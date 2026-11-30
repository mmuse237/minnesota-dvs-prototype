
"use strict";

/* ==================================================
   MINNESOTA DVS PROTOTYPE
   My DVS — Online Services
   ICS 377 - Interaction Design with User Experience
================================================== */

document.addEventListener("DOMContentLoaded", function () {

    const get = id => document.getElementById(id);

    if (!get("online-service-list")) return;

    const user = DVSAuth.requireAuth();

    if (!user) return;

    const STORAGE_KEY = "dvs-transactions-v1";

    let selectedService = null;
    let currentStep = 1;
    let transactionDetails = [];
    let completedTransaction = null;
    let isSubmitting = false;

    /* ==========================================
       DEMONSTRATION SERVICE DEFINITIONS
    ========================================== */

    const ONLINE_SERVICES = {

        "tabs-renewal": {

            title: "Renew vehicle tabs",

            description:
                "Explore a simulated vehicle registration renewal.",

            guidance:
                "Your demonstration renewal is complete. Actual vehicle registration must be renewed through an authorized Minnesota DVS service. No registration or tabs have been issued.",

            fields: [

                {
                    id: "vehicle",
                    label: "Sample vehicle",
                    type: "sample",
                    value: "2022 Toyota Camry"
                },

                {
                    id: "plate",
                    label: "Sample license plate",
                    type: "sample",
                    value: "DEMO-123"
                },

                {
                    id: "renewal",
                    label: "Demonstration renewal period",
                    type: "select",
                    options: [
                        "12 months"
                    ]
                },

                {
                    id: "delivery",
                    label: "Preferred delivery method",
                    type: "select",
                    options: [
                        "Mail delivery (simulation)",
                        "Office pickup (simulation)"
                    ]
                }

            ]

        },

        "license-preapplication": {

            title: "License pre-application",

            description:
                "Prepare a demonstration application before visiting a DVS office.",

            guidance:
                "Your sample pre-application has been recorded. Review the applicable document requirements and schedule an office visit if required. This does not constitute an official application.",

            fields: [

                {
                    id: "application",
                    label: "Application type",
                    type: "select",
                    options: [
                        "Driver's license renewal",
                        "First-time driver's license",
                        "Identification card",
                        "REAL ID application"
                    ]
                },

                {
                    id: "credential",
                    label: "Sample applicant",
                    type: "sample",
                    value: "Alex Taylor — Fictional applicant"
                },

                {
                    id: "documents",
                    label: "Document preparation status",
                    type: "select",
                    options: [
                        "I have reviewed the document requirements",
                        "I still need to prepare my documents"
                    ]
                },

                {
                    id: "visit",
                    label: "Preferred visit method",
                    type: "select",
                    options: [
                        "Schedule an appointment",
                        "Explore walk-in availability"
                    ]
                }

            ]

        },

        "address-change": {

            title: "Change your address",

            description:
                "Explore the preparation process for updating a driver's license address.",

            guidance:
                "Your sample address-change preparation is complete. Review official address-change requirements before visiting an office. Your actual address has not been updated.",

            fields: [

                {
                    id: "current-address",
                    label: "Sample current address",
                    type: "sample",
                    value: "100 Example Street, Minneapolis, MN"
                },

                {
                    id: "new-address",
                    label: "Sample new address",
                    type: "sample",
                    value: "200 Demo Avenue, Bloomington, MN"
                },

                {
                    id: "credential-type",
                    label: "Credential type",
                    type: "select",
                    options: [
                        "Standard driver's license",
                        "REAL ID driver's license",
                        "Identification card"
                    ]
                },

                {
                    id: "preparation",
                    label: "Document preparation",
                    type: "select",
                    options: [
                        "Ready to review requirements",
                        "Need help preparing documents"
                    ]
                }

            ]

        },

        "license-replacement": {

            title: "Replace a license",

            description:
                "Prepare a sample request for a replacement driver's license.",

            guidance:
                "Your demonstration replacement request has been recorded. Review the official replacement requirements and visit an appropriate office if necessary. No replacement credential has been issued.",

            fields: [

                {
                    id: "credential",
                    label: "Sample credential number",
                    type: "sample",
                    value: "DEMO-LICENSE-001"
                },

                {
                    id: "reason",
                    label: "Reason for replacement",
                    type: "select",
                    options: [
                        "Lost license",
                        "Stolen license",
                        "Damaged license"
                    ]
                },

                {
                    id: "license-type",
                    label: "Credential type",
                    type: "select",
                    options: [
                        "Standard driver's license",
                        "REAL ID driver's license",
                        "Identification card"
                    ]
                },

                {
                    id: "next-step",
                    label: "Preferred next step",
                    type: "select",
                    options: [
                        "Review document requirements",
                        "Find a DVS office",
                        "Schedule an appointment"
                    ]
                }

            ]

        }

    };

    /* ==========================================
       DIRECT SERVICE ROUTING
    ========================================== */

    const SERVICE_ROUTES = {

        "real-id": {

            workflow: "license-preapplication",

            applicationType: "REAL ID application"

        },

        "license-renewal": {

            workflow: "license-preapplication",

            applicationType: "Driver's license renewal"

        },

        "registration-renewal": {

            workflow: "tabs-renewal"

        },

        "replace-license": {

            workflow: "license-replacement"

        },

        "address-change": {

            workflow: "address-change"

        }

    };

    /* ==========================================
       DOM HELPERS
    ========================================== */

    function makeElement(tag, className, content) {

        const element = document.createElement(tag);

        if (className) {

            element.className = className;

        }

        if (content !== undefined) {

            element.textContent = content;

        }

        return element;

    }

    function makeButton(text, className, handler) {

        const button = makeElement(
            "button",
            className,
            text
        );

        button.type = "button";

        button.addEventListener("click", handler);

        return button;

    }

    function makeLink(text, href, className) {

        const link = makeElement(
            "a",
            className,
            text
        );

        link.href = href;

        return link;

    }

    function formatDate(value) {

        const date = new Date(value);

        if (Number.isNaN(date.getTime())) {

            return "Date unavailable";

        }

        return date.toLocaleString("en-US", {

            month: "long",

            day: "numeric",

            year: "numeric",

            hour: "numeric",

            minute: "2-digit",

            timeZone: "America/Chicago",

            timeZoneName: "short"

        });

    }

    function showFeedback(message) {

        const feedback = get("transaction-feedback");

        if (!feedback) return;

        feedback.textContent = message;

        feedback.hidden = false;

    }

    function clearFeedback() {

        const feedback = get("transaction-feedback");

        if (!feedback) return;

        feedback.textContent = "";

        feedback.hidden = true;

    }

    /* ==========================================
       ACCOUNT VALIDATION
    ========================================== */

    function validateCurrentAccount() {

        const currentUser = DVSAuth.requireAuth();

        if (!currentUser) return false;

        if (currentUser.id !== user.id) {

            window.location.href = "dashboard.html";

            return false;

        }

        return true;

    }

    /* ==========================================
       TRANSACTION STORAGE
    ========================================== */

    function getTransactions() {

        const stored = localStorage.getItem(STORAGE_KEY);

        if (!stored) return [];

        const transactions = JSON.parse(stored);

        if (!Array.isArray(transactions)) {

            throw new Error(
                "Transaction storage could not be read."
            );

        }

        return transactions.filter(item =>

            item && typeof item === "object"

        );

    }

    function saveTransaction(transaction) {

        const transactions = getTransactions();

        const duplicate = transactions.some(item =>

            item.id === transaction.id ||

            item.reference === transaction.reference

        );

        if (duplicate) {

            throw new Error(
                "This transaction has already been recorded."
            );

        }

        transactions.push(transaction);

        localStorage.setItem(

            STORAGE_KEY,

            JSON.stringify(transactions)

        );

    }

    function getUserTransactions() {

        return getTransactions().filter(item =>

            item.userId === user.id

        );

    }

    function generateReference() {

        return "DEMO-TXN-" +

            crypto.randomUUID()

                .replaceAll("-", "")

                .slice(0, 16)

                .toUpperCase();

    }

    /* ==========================================
       SERVICE SEARCH AND FILTERING
    ========================================== */

    const searchInput = get("online-service-search");

    const categoryInput = get("online-service-category");

    function filterServices() {

        const query = searchInput.value

            .trim()

            .toLowerCase();

        const category = categoryInput.value;

        const words = query.split(/\s+/)

            .filter(Boolean);

        let visibleCount = 0;

        document.querySelectorAll(

            "[data-online-card]"

        ).forEach(card => {

            const searchable = (

                (card.dataset.search || "") + " " +

                card.textContent

            ).toLowerCase();

            const matchesSearch = words.every(

                word => searchable.includes(word)

            );

            const matchesCategory =

                category === "all" ||

                card.dataset.category === category;

            const visible =

                matchesSearch && matchesCategory;

            card.hidden = !visible;

            if (visible) visibleCount++;

        });

        get("online-service-results-count")

            .textContent =

            `Showing ${visibleCount} of ${Object.keys(ONLINE_SERVICES).length} services`;

        get("online-services-empty").hidden =

            visibleCount > 0;

    }

    function resetFilters() {

        searchInput.value = "";

        categoryInput.value = "all";

        filterServices();

    }

    searchInput.addEventListener(

        "input",

        filterServices

    );

    categoryInput.addEventListener(

        "change",

        filterServices

    );

    get("reset-online-filters")

        .addEventListener("click", resetFilters);

    get("clear-online-search")

        .addEventListener("click", resetFilters);

    /* ==========================================
       TRANSACTION PROGRESS
    ========================================== */

    function showStep(step) {

        currentStep = step;

        clearFeedback();

        for (let number = 1; number <= 3; number++) {

            get(`transaction-step-${number}`).hidden =

                number !== step;

        }

        document.querySelectorAll(

            "[data-transaction-step]"

        ).forEach(item => {

            const number = Number(

                item.dataset.transactionStep

            );

            item.classList.toggle(

                "active",

                number === step

            );

            item.classList.toggle(

                "completed",

                number < step

            );

            if (number === step) {

                item.setAttribute(

                    "aria-current",

                    "step"

                );

            } else {

                item.removeAttribute("aria-current");

            }

        });

        const heading = step === 3

            ? get("transaction-success-heading")

            : get("transaction-title");

        if (heading) {

            heading.setAttribute("tabindex", "-1");

            heading.focus();

        }

    }

    /* ==========================================
       BUILD SERVICE FORM
    ========================================== */

    function renderFields(service, applicationType = "") {

        const container = get("transaction-fields");

        container.replaceChildren();

        service.fields.forEach(field => {

            const wrapper = makeElement(

                "div",

                "mb-4"

            );

            const inputId = `online-field-${field.id}`;

            const label = makeElement(

                "label",

                "form-label",

                field.label

            );

            label.htmlFor = inputId;

            wrapper.appendChild(label);

            if (field.type === "sample") {

                const input = makeElement(

                    "input",

                    "form-control"

                );

                input.type = "text";

                input.id = inputId;

                input.value = field.value;

                input.readOnly = true;

                const helpId = `${inputId}-help`;

                input.setAttribute(

                    "aria-describedby",

                    helpId

                );

                wrapper.appendChild(input);

                const help = makeElement(

                    "div",

                    "form-text",

                    "Fictional sample information. This field cannot be edited."

                );

                help.id = helpId;

                wrapper.appendChild(help);

            } else if (field.type === "select") {

                const select = makeElement(

                    "select",

                    "form-select"

                );

                select.id = inputId;

                select.required = true;

                const placeholder = makeElement(

                    "option",

                    "",

                    "Select an option"

                );

                placeholder.value = "";

                placeholder.disabled = true;

                placeholder.selected = true;

                select.appendChild(placeholder);

                field.options.forEach(value => {

                    const option = makeElement(

                        "option",

                        "",

                        value

                    );

                    option.value = value;

                    select.appendChild(option);

                });

                if (

                    field.id === "application" &&

                    field.options.includes(applicationType)

                ) {

                    select.value = applicationType;

                } else if (field.options.length === 1) {

                    select.value = field.options[0];

                }

                wrapper.appendChild(select);

            }

            container.appendChild(wrapper);

        });

    }

    /* ==========================================
       START TRANSACTION
    ========================================== */

    function startTransaction(

        serviceId,

        applicationType = ""

    ) {

        if (!validateCurrentAccount()) return;

        if (!Object.hasOwn(ONLINE_SERVICES, serviceId)) {

            return;

        }

        const service = ONLINE_SERVICES[serviceId];

        selectedService = {

            id: serviceId,

            ...service

        };

        transactionDetails = [];

        completedTransaction = null;

        isSubmitting = false;

        get("transaction-title").textContent =

            service.title;

        get("transaction-description").textContent =

            service.description;

        get("transaction-consent").checked = false;

        get("confirm-transaction-consent").checked = false;

        get("confirm-transaction").disabled = true;

        get("transaction-copy-feedback").textContent = "";

        get("cancel-transaction").hidden = false;

        renderFields(service, applicationType);

        get("available-services").hidden = true;

        get("online-transaction-history").hidden = true;

        get("transaction-workflow").hidden = false;

        showStep(1);

        get("transaction-workflow").scrollIntoView({

            behavior: "auto",

            block: "start"

        });

    }

    document.querySelectorAll(

        "[data-start-service]"

    ).forEach(button => {

        button.addEventListener("click", function () {

            startTransaction(

                button.dataset.startService

            );

        });

    });

    /* ==========================================
       REVIEW TRANSACTION
    ========================================== */

    function appendSummaryRow(container, label, value) {

        const row = makeElement(

            "div",

            "summary-row"

        );

        const name = makeElement(

            "span",

            "",

            label

        );

        const content = makeElement(

            "strong",

            "text-break",

            value

        );

        row.append(name, content);

        container.appendChild(row);

    }

    function renderReview() {

        const container = get("transaction-review");

        container.replaceChildren();

        appendSummaryRow(

            container,

            "Service",

            selectedService.title

        );

        transactionDetails.forEach(detail => {

            appendSummaryRow(

                container,

                detail.label,

                detail.value

            );

        });

        appendSummaryRow(

            container,

            "Transaction type",

            "Academic demonstration"

        );

        const guidance = get("transaction-next-steps");

        guidance.replaceChildren(

            makeElement(

                "strong",

                "",

                "What happens next?"

            ),

            makeElement(

                "p",

                "small mb-0 mt-2",

                "After confirmation, your demonstration transaction will be saved to your account history. No actual government application or payment will be submitted."

            )

        );

    }

    /* ==========================================
       FORM VALIDATION
    ========================================== */

    get("transaction-form").addEventListener(

        "submit",

        function (event) {

            event.preventDefault();

            if (!selectedService || currentStep !== 1) {

                return;

            }

            if (!validateCurrentAccount()) return;

            clearFeedback();

            if (!get("transaction-consent").checked) {

                showFeedback(

                    "Please acknowledge the demonstration notice."

                );

                get("transaction-consent").focus();

                return;

            }

            const details = [];

            for (const field of selectedService.fields) {

                const input = get(

                    `online-field-${field.id}`

                );

                if (!input) {

                    showFeedback(

                        "A required field could not be loaded. Please restart the transaction."

                    );

                    return;

                }

                const value = field.type === "sample"

                    ? field.value

                    : input.value;

                if (!value) {

                    showFeedback(

                        "Please complete all required selections."

                    );

                    input.focus();

                    return;

                }

                if (

                    field.type === "select" &&

                    !field.options.includes(value)

                ) {

                    showFeedback(

                        "Please select a valid service option."

                    );

                    input.focus();

                    return;

                }

                details.push({

                    label: field.label,

                    value

                });

            }

            transactionDetails = details;

            renderReview();

            get("confirm-transaction-consent")

                .checked = false;

            get("confirm-transaction").disabled = true;

            showStep(2);

        }

    );

    /* ==========================================
       EDIT INFORMATION
    ========================================== */

    get("edit-transaction").addEventListener(

        "click",

        function () {

            if (isSubmitting) return;

            // Preserve existing form selections.

            showStep(1);

        }

    );

    get("confirm-transaction-consent")

        .addEventListener("change", function () {

            get("confirm-transaction").disabled =

                !this.checked || isSubmitting;

        });

    /* ==========================================
       RELATED DVS SERVICE
    ========================================== */

    function getRelatedServiceId(transaction) {

        switch (transaction.serviceId) {

            case "tabs-renewal":

                return "registration-renewal";

            case "address-change":

                return "address-change";

            case "license-replacement":

                return "replace-license";

            case "license-preapplication": {

                const application = transaction.details?.find(

                    detail =>

                        detail.label === "Application type"

                );

                if (

                    application?.value ===

                    "REAL ID application"

                ) {

                    return "real-id";

                }

                if (

                    application?.value ===

                    "Driver's license renewal"

                ) {

                    return "license-renewal";

                }

                return "";

            }

            default:

                return "";

        }

    }

    function getTransactionTitle(transaction) {

        if (transaction.serviceId === "license-preapplication") {

            const application = transaction.details?.find(

                detail => detail.label === "Application type"

            );

            if (application?.value) {

                return application.value + " — Pre-application";

            }

        }

        return transaction.serviceTitle;

    }

    /* ==========================================
       CONFIRM AND SAVE TRANSACTION
    ========================================== */

    get("confirm-transaction").addEventListener(

        "click",

        function () {

            if (

                !selectedService ||

                currentStep !== 2 ||

                isSubmitting ||

                completedTransaction

            ) {

                return;

            }

            if (!validateCurrentAccount()) return;

            if (!get("confirm-transaction-consent").checked) {

                showFeedback(

                    "Please confirm that you have reviewed the transaction."

                );

                return;

            }

            isSubmitting = true;

            this.disabled = true;

            clearFeedback();

            let transaction;

            try {

                transaction = {

                    id: crypto.randomUUID(),

                    reference: generateReference(),

                    userId: user.id,

                    serviceId: selectedService.id,

                    serviceTitle: selectedService.title,

                    details: transactionDetails.map(

                        detail => ({ ...detail })

                    ),

                    guidance: selectedService.guidance,

                    status: "completed",

                    amount: 0,

                    createdAt: new Date().toISOString(),

                    isSimulation: true

                };

                transaction.relatedServiceId =

                    getRelatedServiceId(transaction);

                transaction.serviceTitle =

                    getTransactionTitle(transaction);

                saveTransaction(transaction);

            } catch (error) {

                console.error(error);

                showFeedback(

                    "Unable to save your transaction. Please check that browser storage is available and try again."

                );

                isSubmitting = false;

                this.disabled = false;

                return;

            }

            completedTransaction = transaction;

            isSubmitting = false;

            renderConfirmation(transaction);

            renderHistory();

        }

    );

    /* ==========================================
       SERVICE-SPECIFIC NEXT STEPS
    ========================================== */

    function createNextStepActions(transaction) {

        const relatedService =

            getRelatedServiceId(transaction);

        const query = relatedService

            ? "?service=" + encodeURIComponent(relatedService)

            : "";

        const actions = makeElement(

            "div",

            "d-flex flex-wrap gap-2"

        );

        if (transaction.serviceId === "tabs-renewal") {

            actions.append(

                makeLink(

                    "Vehicle registration information",

                    "vehicles.html?service=registration-renewal",

                    "btn btn-sm btn-outline-primary"

                )

            );

        } else {

            actions.append(

                makeLink(

                    "Review document checklist",

                    "resources.html" + query + "#checklists",

                    "btn btn-sm btn-outline-primary"

                ),

                makeLink(

                    relatedService

                        ? "Find a compatible office"

                        : "Find a DVS office",

                    "locations.html" + query,

                    "btn btn-sm btn-outline-primary"

                ),

                makeLink(

                    "Schedule appointment",

                    "appointments.html" + query,

                    "btn btn-sm btn-primary"

                )

            );

        }

        actions.append(

            makeLink(

                "Return to My Account",

                "dashboard.html",

                "btn btn-sm btn-outline-primary"

            )

        );

        return actions;

    }

    /* ==========================================
       TRANSACTION CONFIRMATION
    ========================================== */

    function renderConfirmation(transaction) {

        get("transaction-reference").textContent =

            transaction.reference;

        get("completed-service-title").textContent =

            transaction.serviceTitle;

        get("completed-transaction-date").textContent =

            formatDate(transaction.createdAt);

        const guidance = get(

            "completed-transaction-guidance"

        );

        guidance.replaceChildren();

        guidance.append(

            makeElement(

                "strong",

                "",

                "Next steps"

            ),

            makeElement(

                "p",

                "small mt-2 mb-3",

                transaction.guidance

            ),

            createNextStepActions(transaction)

        );

        get("cancel-transaction").hidden = true;

        showStep(3);

    }

    /* ==========================================
       EXIT TRANSACTION
    ========================================== */

    const exitModal = bootstrap.Modal.getOrCreateInstance(

        get("exit-transaction-modal")

    );

    function returnToServices() {

        selectedService = null;

        completedTransaction = null;

        transactionDetails = [];

        currentStep = 1;

        isSubmitting = false;

        clearFeedback();

        get("transaction-workflow").hidden = true;

        get("available-services").hidden = false;

        get("online-transaction-history").hidden = false;

        get("transaction-fields").replaceChildren();

        get("transaction-review").replaceChildren();

        get("transaction-consent").checked = false;

        get("confirm-transaction-consent").checked = false;

        get("confirm-transaction").disabled = true;

        get("transaction-copy-feedback").textContent = "";

        // Remove direct service parameters so refreshing
        // does not reopen a discarded transaction.

        try {

            const url = new URL(window.location.href);

            url.searchParams.delete("service");

            url.searchParams.delete("application");

            url.searchParams.delete("applicationType");

            url.searchParams.delete("source");

            window.history.replaceState({}, "", url);

        } catch (error) {

            console.warn(

                "Unable to clear service parameters.",

                error

            );

        }

        resetFilters();

        renderHistory();

        const heading =

            get("available-services-heading") ||

            get("available-services");

        if (heading) {

            heading.setAttribute("tabindex", "-1");

            heading.focus();

        }

        get("available-services").scrollIntoView({

            behavior: "auto",

            block: "start"

        });

    }

    function requestExit() {

        if (isSubmitting) return;

        if (currentStep === 3) {

            returnToServices();

            return;

        }

        exitModal.show();

    }

    get("cancel-transaction").addEventListener(

        "click",

        requestExit

    );

    get("transaction-back-to-services").addEventListener(

        "click",

        requestExit

    );

    get("confirm-exit-transaction").addEventListener(

        "click",

        function () {

            exitModal.hide();

            returnToServices();

        }

    );

    get("start-another-transaction").addEventListener(

        "click",

        returnToServices

    );

    /* ==========================================
       COPY CONFIRMATION REFERENCE
    ========================================== */

    get("copy-transaction-reference").addEventListener(

        "click",

        async function () {

            if (!completedTransaction) return;

            const feedback = get(

                "transaction-copy-feedback"

            );

            try {

                await navigator.clipboard.writeText(

                    completedTransaction.reference

                );

                feedback.className =

                    "small text-success";

                feedback.textContent =

                    "Reference number copied.";

            } catch (error) {

                feedback.className =

                    "small text-muted";

                feedback.textContent =

                    "Unable to copy automatically. You can select and copy the reference number manually.";

            }

        }

    );

    /* ==========================================
       PRINT TRANSACTION CONFIRMATION
    ========================================== */

    function printConfirmation(transaction) {

        if (!validateCurrentAccount()) return;

        if (transaction.userId !== user.id) return;

        const printWindow = window.open(

            "",

            "_blank",

            "width=800,height=700"

        );

        if (!printWindow) {

            alert(

                "Please allow pop-ups to print your demonstration confirmation."

            );

            return;

        }

        const doc = printWindow.document;

        doc.title = "My DVS — Demo Transaction";

        const style = doc.createElement("style");

        style.textContent = `

            body {

                font-family: Arial, sans-serif;

                color: #243447;

                max-width: 750px;

                margin: 40px auto;

                padding: 20px;

                line-height: 1.6;

            }

            h1, h2 {

                color: #003865;

            }

            .notice {

                border: 2px solid #003865;

                padding: 15px;

                margin: 20px 0;

            }

            .record {

                border-bottom: 1px solid #ddd;

                padding: 10px 0;

            }

            @media print {

                body {

                    margin: 0;

                }

            }

        `;

        doc.head.appendChild(style);

        function addText(tag, value, className) {

            const element = doc.createElement(tag);

            element.textContent = value;

            if (className) {

                element.className = className;

            }

            doc.body.appendChild(element);

        }

        addText(

            "h1",

            "My DVS — Demonstration Confirmation"

        );

        addText(

            "p",

            "ACADEMIC PROTOTYPE — NOT AN OFFICIAL GOVERNMENT DOCUMENT",

            "notice"

        );

        addText(

            "h2",

            transaction.serviceTitle

        );

        addText(

            "p",

            `Reference: ${transaction.reference}`,

            "record"

        );

        addText(

            "p",

            `Completed: ${formatDate(transaction.createdAt)}`,

            "record"

        );

        addText(

            "p",

            "Amount charged: $0.00",

            "record"

        );

        addText(

            "p",

            "Status: Demonstration recorded",

            "record"

        );

        (transaction.details || []).forEach(detail => {

            addText(

                "p",

                `${detail.label}: ${detail.value}`,

                "record"

            );

        });

        addText(

            "h2",

            "Next steps"

        );

        addText(

            "p",

            transaction.guidance || ""

        );

        addText(

            "p",

            "No actual application, payment or transaction has been submitted to Minnesota DVS.",

            "notice"

        );

        printWindow.focus();

        setTimeout(function () {

            printWindow.print();

        }, 250);

    }

    get("print-transaction").addEventListener(

        "click",

        function () {

            if (completedTransaction) {

                printConfirmation(

                    completedTransaction

                );

            }

        }

    );

    /* ==========================================
       TRANSACTION DETAILS MODAL
    ========================================== */

    const detailsModal =

        bootstrap.Modal.getOrCreateInstance(

            get("transaction-details-modal")

        );

    function showTransactionDetails(transaction) {

        if (!validateCurrentAccount()) return;

        if (transaction.userId !== user.id) return;

        const container = get(

            "transaction-details-body"

        );

        container.replaceChildren();

        appendSummaryRow(

            container,

            "Service",

            transaction.serviceTitle

        );

        appendSummaryRow(

            container,

            "Reference",

            transaction.reference

        );

        appendSummaryRow(

            container,

            "Completed",

            formatDate(transaction.createdAt)

        );

        appendSummaryRow(

            container,

            "Status",

            "Demonstration recorded"

        );

        appendSummaryRow(

            container,

            "Amount charged",

            "$0.00"

        );

        (transaction.details || []).forEach(detail => {

            appendSummaryRow(

                container,

                detail.label,

                detail.value

            );

        });

        container.appendChild(

            makeElement(

                "p",

                "small text-muted mt-3",

                transaction.guidance || ""

            )

        );

        container.appendChild(

            createNextStepActions(transaction)

        );

        container.appendChild(

            makeButton(

                "Print confirmation",

                "btn btn-outline-primary mt-3",

                () => printConfirmation(transaction)

            )

        );

        detailsModal.show();

    }

    /* ==========================================
       TRANSACTION HISTORY
    ========================================== */

    const historySearch = get(

        "transaction-history-search"

    );

    const historySort = get(

        "transaction-history-sort"

    );

    function renderHistory() {

        const container = get(

            "transaction-history-list"

        );

        container.replaceChildren();

        let transactions;

        try {

            transactions = getUserTransactions();

        } catch (error) {

            get("transaction-history-empty").hidden = true;

            get("transaction-history-no-results")

                .hidden = true;

            get("transaction-history-count")

                .textContent = "History unavailable";

            container.appendChild(

                makeElement(

                    "div",

                    "alert alert-warning",

                    "Transaction history could not be loaded from browser storage."

                )

            );

            return;

        }

        const query = historySearch.value

            .trim()

            .toLowerCase();

        const words = query.split(/\s+/)

            .filter(Boolean);

        const filtered = transactions.filter(item => {

            const searchable = [

                item.serviceTitle,

                item.reference,

                item.status

            ].join(" ").toLowerCase();

            return words.every(

                word => searchable.includes(word)

            );

        });

        switch (historySort.value) {

            case "oldest":

                filtered.sort((a, b) =>

                    String(a.createdAt).localeCompare(

                        String(b.createdAt)

                    )

                );

                break;

            case "service":

                filtered.sort((a, b) =>

                    String(a.serviceTitle).localeCompare(

                        String(b.serviceTitle)

                    )

                );

                break;

            default:

                filtered.sort((a, b) =>

                    String(b.createdAt).localeCompare(

                        String(a.createdAt)

                    )

                );

        }

        get("transaction-history-count").textContent =

            `Showing ${filtered.length} of ${transactions.length} transactions`;

        get("transaction-history-empty").hidden =

            transactions.length > 0;

        get("transaction-history-no-results").hidden =

            transactions.length === 0 ||

            filtered.length > 0;

        filtered.forEach(transaction => {

            const card = makeElement(

                "article",

                "border rounded-3 p-3 mb-3"

            );

            const header = makeElement(

                "div",

                "d-flex flex-wrap justify-content-between align-items-start gap-2"

            );

            const heading = makeElement(

                "h3",

                "h5 mb-1",

                transaction.serviceTitle

            );

            const status = makeElement(

                "span",

                "status-badge status-online",

                "Demo recorded"

            );

            header.append(heading, status);

            const reference = makeElement(

                "p",

                "small text-muted text-break mb-2",

                `Reference: ${transaction.reference}`

            );

            const date = makeElement(

                "p",

                "small mb-2",

                formatDate(transaction.createdAt)

            );

            const amount = makeElement(

                "p",

                "fw-semibold mb-3",

                "Amount charged: $0.00"

            );

            const actions = makeElement(

                "div",

                "d-flex flex-wrap gap-2"

            );

            actions.append(

                makeButton(

                    "View details",

                    "btn btn-sm btn-outline-primary",

                    () => showTransactionDetails(transaction)

                ),

                makeButton(

                    "Print confirmation",

                    "btn btn-sm btn-outline-primary",

                    () => printConfirmation(transaction)

                )

            );

            card.append(

                header,

                reference,

                date,

                amount,

                actions

            );

            container.appendChild(card);

        });

    }

    historySearch.addEventListener(

        "input",

        renderHistory

    );

    historySort.addEventListener(

        "change",

        renderHistory

    );

    get("reset-transaction-history")

        .addEventListener("click", function () {

            historySearch.value = "";

            historySort.value = "newest";

            renderHistory();

        });

    /* ==========================================
       UNSAVED TRANSACTION WARNING
    ========================================== */

    window.addEventListener(

        "beforeunload",

        function (event) {

            if (

                selectedService &&

                !completedTransaction &&

                currentStep < 3

            ) {

                event.preventDefault();

                event.returnValue = "";

            }

        }

    );

    /* ==========================================
       STORAGE SYNCHRONIZATION
    ========================================== */

    window.addEventListener(

        "storage",

        function (event) {

            if (

                event.key === STORAGE_KEY ||

                event.key === null

            ) {

                if (validateCurrentAccount()) {

                    renderHistory();

                }

            }

        }

    );

    window.addEventListener(

        "pageshow",

        function (event) {

            if (event.persisted && validateCurrentAccount()) {

                renderHistory();

            }

        }

    );

    document.addEventListener(

        "visibilitychange",

        function () {

            if (

                !document.hidden &&

                validateCurrentAccount()

            ) {

                renderHistory();

            }

        }

    );

    /* ==========================================
       INITIALIZE ONLINE SERVICES
    ========================================== */

    filterServices();

    renderHistory();

    const params = new URLSearchParams(

        window.location.search

    );

    const requestedService = params.get("service");

    const requestedSource = params.get("source");

    const requestedApplication =

        params.get("application") ||

        params.get("applicationType") ||

        "";

    // Accept direct links from the main service pages.

    if (

        requestedService &&

        Object.hasOwn(SERVICE_ROUTES, requestedService)

    ) {

        const route = SERVICE_ROUTES[requestedService];

        startTransaction(

            route.workflow,

            route.applicationType || ""

        );

    } else if (

        requestedService &&

        Object.hasOwn(ONLINE_SERVICES, requestedService)

    ) {

        let applicationType = requestedApplication;

        if (requestedService === "license-preapplication") {

            if (

                requestedSource &&

                Object.hasOwn(SERVICE_ROUTES, requestedSource)

            ) {

                const route = SERVICE_ROUTES[requestedSource];

                if (route.workflow === requestedService) {

                    applicationType =

                        route.applicationType || applicationType;

                }

            }

            if (applicationType === "real-id") {

                applicationType = "REAL ID application";

            } else if (applicationType === "license-renewal") {

                applicationType = "Driver's license renewal";

            }

        }

        startTransaction(

            requestedService,

            applicationType

        );

    }

});

/* ---------- End of Online Services ---------- */
