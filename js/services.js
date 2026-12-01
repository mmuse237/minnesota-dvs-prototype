
/* ==================================================
   MINNESOTA DVS PROTOTYPE
   ICS 377 - Interaction Design with User Experience
   Service Selection and Document Checklists
================================================== */

(function () {

    "use strict";

    /* ==========================================
       ONLINE SERVICE WORKFLOW MAPPINGS
    ========================================== */

    const ONLINE_WORKFLOWS = {

        "license-renewal": {
            id: "license-preapplication",
            label: "Start demo renewal preparation"
        },

        "real-id": {
            id: "license-preapplication",
            label: "Start demo REAL ID preparation"
        },

        "replace-license": {
            id: "license-replacement",
            label: "Start demo replacement request"
        },

        "address-change": {
            id: "address-change",
            label: "Start demo address change"
        },

        "registration-renewal": {
            id: "tabs-renewal",
            label: "Start demo online renewal"
        }

    };

    document.addEventListener(
        "DOMContentLoaded",
        initializeServices
    );

    /* ==========================================
       INITIALIZE SERVICE PAGE
    ========================================== */

    function initializeServices() {

        const serviceList =
            document.getElementById("service-list");

        const serviceDetails =
            document.getElementById("service-details");

        const feedback =
            document.getElementById("service-feedback");

        const category =
            document.body.dataset.serviceCategory;

        let feedbackTimer;

        if (!serviceList || !serviceDetails || !category) {
            return;
        }

        if (typeof DVS_SERVICES === "undefined") {

            serviceDetails.textContent =
                "Service information could not be loaded.";

            return;
        }

        const services = DVS_SERVICES.filter(
            service => service.category === category
        );

        if (services.length === 0) {

            serviceDetails.textContent =
                "No services are currently available in this category.";

            return;
        }

        const params = new URLSearchParams(
            window.location.search
        );

        const requestedService = params.get("service");

        let activeService = services.find(
            service => service.id === requestedService
        ) || services[0];

        serviceDetails.setAttribute("tabindex", "-1");

        renderServiceList();

        renderServiceDetails(activeService);

        /* ==========================================
           SERVICE SELECTION
        ========================================== */

        function renderServiceList() {

            serviceList.innerHTML = services.map(service => {

                const selected =
                    service.id === activeService.id;

                return `

                    <button
                        type="button"
                        class="list-group-item list-group-item-action
                        ${selected ? "active" : ""}"
                        data-service-id="${escapeText(service.id)}"
                        aria-pressed="${selected}"
                        ${selected
                            ? 'style="background-color:#003865;border-color:#003865;color:#ffffff;"'
                            : ""}>

                        <div class="d-flex align-items-center gap-2">

                            <i class="${getIcon(service.icon)}"
                               aria-hidden="true"></i>

                            <span class="flex-grow-1">

                                ${escapeText(
                                    service.shortTitle ||
                                    service.title
                                )}

                            </span>

                            <i class="bi bi-chevron-right"
                               aria-hidden="true"></i>

                        </div>

                    </button>

                `;

            }).join("");

        }

        serviceList.addEventListener(
            "click",
            function (event) {

                const button = event.target.closest(
                    "[data-service-id]"
                );

                if (!button) return;

                const selectedService = services.find(
                    service =>
                        service.id === button.dataset.serviceId
                );

                if (!selectedService) return;

                if (selectedService.id === activeService.id) {

                    if (window.innerWidth < 992) {

                        serviceDetails.focus({
                            preventScroll: true
                        });

                        serviceDetails.scrollIntoView({
                            behavior: "auto",
                            block: "start"
                        });

                    }

                    return;

                }

                activeService = selectedService;

                clearServiceFeedback();

                renderServiceList();

                renderServiceDetails(activeService);

                updateServiceURL(activeService.id);

                const selectedButton = Array.from(

                    serviceList.querySelectorAll(
                        "[data-service-id]"
                    )

                ).find(
                    item =>
                        item.dataset.serviceId === activeService.id
                );

                if (selectedButton) {

                    selectedButton.focus();

                }

                if (window.innerWidth < 992) {

                    serviceDetails.focus({
                        preventScroll: true
                    });

                    serviceDetails.scrollIntoView({
                        behavior: "auto",
                        block: "start"
                    });

                }

            }
        );

        /* ==========================================
           SERVICE DETAILS
        ========================================== */

        function renderServiceDetails(service) {

            const documents = Array.isArray(service.documents)
                ? service.documents
                : [];

            const steps = Array.isArray(service.steps)
                ? service.steps
                : [];

            const notes = Array.isArray(service.notes)
                ? service.notes
                : service.notes
                    ? [service.notes]
                    : [];

            const savedDocuments = loadChecklist(service.id);

            const availability = getAvailability(service.type);

            const serviceID = encodeURIComponent(service.id);

            const officialURL = safeURL(service.officialUrl);

            const onlineURL = safeURL(service.onlineUrl);

            const workflow = ONLINE_WORKFLOWS[service.id];

            const internalOnlineURL = workflow

    ? `online-services.html?service=${encodeURIComponent(workflow.id)}&source=${encodeURIComponent(service.id)}`

    : "";

            const user =
                window.DVSAuth?.getCurrentUser() || null;

            serviceDetails.innerHTML = `

                <!-- Service Header -->

                <div class="d-flex align-items-start gap-3 mb-3">

                    <div class="service-icon flex-shrink-0">

                        <i class="${getIcon(service.icon)}"
                           aria-hidden="true"></i>

                    </div>

                    <div>

                        <span class="status-badge ${availability.className}">

                            <i class="${availability.icon}"
                               aria-hidden="true"></i>

                            ${escapeText(availability.label)}

                        </span>

                        <h2 class="h3 mt-3 mb-2">

                            ${escapeText(service.title)}

                        </h2>

                        <p class="text-muted mb-0">

                            ${escapeText(service.description)}

                        </p>

                    </div>

                </div>

                <!-- Service Availability Explanation -->

                <div class="info-box mt-3">

                    <div class="d-flex align-items-start gap-2">

                        <i class="bi bi-info-circle"
                           aria-hidden="true"></i>

                        <div>

                            <strong>
                                How this service works
                            </strong>

                            <p class="small mb-0 mt-1">

                                ${escapeText(
                                    getServiceExplanation(service)
                                )}

                            </p>

                        </div>

                    </div>

                </div>

                <hr class="my-4">

                <!-- Application Process -->

                <section aria-labelledby="application-process-heading">

                    <h3 id="application-process-heading"
                        class="h5 mb-3">

                        <i class="bi bi-list-ol me-2 text-primary"
                           aria-hidden="true"></i>

                        Application process

                    </h3>

                    ${steps.length > 0 ? `

                        <ol class="list-group list-group-numbered mb-4">

                            ${steps.map(step => `

                                <li class="list-group-item py-3">

                                    ${escapeText(step)}

                                </li>

                            `).join("")}

                        </ol>

                    ` : `

                        <p>

                            Consult the official service requirements
                            for the application process.

                        </p>

                    `}

                </section>

                <!-- Interactive Document Checklist -->

                <section aria-labelledby="document-checklist-heading">

                    <div class="d-flex flex-wrap
                                justify-content-between
                                align-items-center gap-2 mb-3">

                        <h3 id="document-checklist-heading"
                            class="h5 mb-0">

                            <i class="bi bi-list-check me-2 text-primary"
                               aria-hidden="true"></i>

                            Document checklist

                        </h3>

                        ${documents.length > 0 ? `

                            <button
                                type="button"
                                id="reset-checklist"
                                class="btn btn-sm btn-outline-primary">

                                <i class="bi bi-arrow-counterclockwise me-1"
                                   aria-hidden="true"></i>

                                Reset checklist

                            </button>

                        ` : ""}

                    </div>

                    <p class="text-muted small">

                        Check off the items you have prepared.
                        Your progress is saved in this browser
                        when local storage is available.

                        Some requirements may only apply to
                        certain applicants.

                        Do not enter personal document numbers
                        or sensitive information.

                    </p>

                    ${documents.length > 0 ? `

                        <div class="content-panel mb-4">

                            <div class="d-flex justify-content-between
                                        align-items-center mb-2">

                                <strong class="small">

                                    Preparation progress

                                </strong>

                                <span
                                    id="checklist-count"
                                    class="small"
                                    aria-live="polite">
                                </span>

                            </div>

                            <div
                                class="progress mb-4"
                                role="progressbar"
                                id="checklist-progress"
                                aria-label="Document preparation progress"
                                aria-valuemin="0"
                                aria-valuemax="100"
                                aria-valuenow="0">

                                <div
                                    id="checklist-progress-bar"
                                    class="progress-bar"
                                    style="width:0%">
                                </div>

                            </div>

                            <div class="document-checklist">

                                ${documents.map((item, index) => `

                                    <div class="checklist-item">

                                        <input
                                            type="checkbox"
                                            class="form-check-input"
                                            id="document-${index}"
                                            data-document-index="${index}"
                                            ${savedDocuments.includes(index)
                                                ? "checked"
                                                : ""}>

                                        <label for="document-${index}">

                                            ${escapeText(item)}

                                        </label>

                                    </div>

                                `).join("")}

                            </div>

                            <div
                                id="checklist-complete"
                                class="success-box mt-3 mb-0"
                                role="status"
                                hidden>

                                <i class="bi bi-check-circle me-2"
                                   aria-hidden="true"></i>

                                All preparation items are marked complete.

                                Some documents may only apply to
                                certain applicants.

                                Verify the official requirements
                                before completing your transaction.

                            </div>

                        </div>

                    ` : `

                        <p class="text-muted">

                            Consult the official service provider
                            for applicable document requirements.

                        </p>

                    `}

                </section>

                <!-- Fee Information -->

                <section aria-labelledby="fee-heading">

                    <div class="info-box">

                        <h3 id="fee-heading" class="h5">

                            <i class="bi bi-cash-coin me-2"
                               aria-hidden="true"></i>

                            Fees and payment

                        </h3>

                        <p class="mb-2">

                            ${escapeText(
                                service.fee ||
                                "Fees vary depending on the transaction."
                            )}

                        </p>

                        <p class="small mb-0">

                            Verify current fees with the official
                            service provider.

                            No payments are collected through
                            this prototype.

                        </p>

                    </div>

                </section>

                <!-- Additional Service Information -->

                ${notes.length > 0 ? `

                    <section aria-labelledby="important-information-heading">

                        <div class="warning-box">

                            <h3
                                id="important-information-heading"
                                class="h5">

                                <i class="bi bi-exclamation-circle me-2"
                                   aria-hidden="true"></i>

                                Important information

                            </h3>

                            <ul class="mb-0">

                                ${notes.map(note => `

                                    <li class="mb-2">

                                        ${escapeText(note)}

                                    </li>

                                `).join("")}

                            </ul>

                        </div>

                    </section>

                ` : ""}

                <hr class="my-4">

                <!-- Internal Service Actions -->

                <section aria-labelledby="next-steps-heading">

                    <h3 id="next-steps-heading"
                        class="h5 mb-3">

                        Ready for the next step?

                    </h3>

                    <p class="text-muted">

                        Choose how you would like to continue.
                        Explore available online options or
                        prepare for an in-person visit.

                    </p>

                    ${workflow ? `

                        <div class="info-box mb-4">

                            <div class="d-flex align-items-start gap-3">

                                <div class="service-icon flex-shrink-0">

                                    <i class="bi bi-laptop"
                                       aria-hidden="true"></i>

                                </div>

                                <div class="flex-grow-1">

                                    <h4 class="h6 mb-2">

                                        Online service demonstration

                                    </h4>

                                    <p class="small mb-3">

                                        ${escapeText(
                                            getWorkflowDescription(service.id)
                                        )}

                                    </p>

                                    <p class="small mb-3">

                                        ${user

                                            ? "You are signed in and can continue to the demonstration."

                                            : "Sign in or create a free demo account to continue. A quick demo account is also available."

                                        }

                                    </p>

                                    <a href="${internalOnlineURL}"
                                       class="btn btn-primary">

                                        ${escapeText(workflow.label)}

                                        <i class="bi bi-arrow-right ms-2"
                                           aria-hidden="true"></i>

                                    </a>

                                    <p class="small text-muted mt-3 mb-0">

                                        No actual applications,
                                        payments or government
                                        transactions are submitted.

                                    </p>

                                </div>

                            </div>

                        </div>

                    ` : ""}

                    <div class="d-flex flex-wrap gap-3">

                        <a
                            href="locations.html?service=${serviceID}"
                            class="btn ${workflow
                                ? "btn-outline-primary"
                                : "btn-primary"}">

                            <i class="bi bi-geo-alt me-2"
                               aria-hidden="true"></i>

                            Find a compatible office

                        </a>

                        ${service.appointment === true ? `

                            <a
                                href="appointments.html?service=${serviceID}"
                                class="btn btn-outline-primary">

                                <i class="bi bi-calendar-plus me-2"
                                   aria-hidden="true"></i>

                                Schedule demo appointment

                            </a>

                        ` : ""}

                        <button
                            type="button"
                            id="print-service"
                            class="btn btn-outline-primary">

                            <i class="bi bi-printer me-2"
                               aria-hidden="true"></i>

                            Print requirements

                        </button>

                    </div>

                    ${service.id === "road-test" ? `

                        <div class="simulation-note mt-3">

                            <i class="bi bi-info-circle me-1"
                               aria-hidden="true"></i>

                            Road tests must be completed in person
                            at an authorized exam station.
                            Online scheduling does not replace
                            the actual driving test.

                        </div>

                    ` : ""}

                </section>

                <!-- Supplementary Official Resources -->

                <div class="border-top mt-4 pt-3">

                    <h3 class="h6">

                        Official information and resources

                    </h3>

                    <p class="small text-muted">

                        Use these supplementary resources
                        to verify requirements or complete
                        an actual government transaction.

                        These links open external websites.

                    </p>

                    <div class="d-flex flex-wrap gap-3 small">

                        ${officialURL ? `

                            <a
                                href="${escapeText(officialURL)}"
                                target="_blank"
                                rel="noopener noreferrer">

                                ${escapeText(
                                    getOfficialLinkLabel(service.id)
                                )}

                                <i class="bi bi-box-arrow-up-right ms-1"
                                   aria-hidden="true"></i>

                                <span class="visually-hidden">

                                    (opens in a new tab)

                                </span>

                            </a>

                        ` : ""}

                        ${onlineURL && onlineURL !== officialURL ? `

                            <a
                                href="${escapeText(onlineURL)}"
                                target="_blank"
                                rel="noopener noreferrer">

                                Official DVS service portal

                                <i class="bi bi-box-arrow-up-right ms-1"
                                   aria-hidden="true"></i>

                                <span class="visually-hidden">

                                    (opens in a new tab)

                                </span>

                            </a>

                        ` : ""}

                    </div>

                    ${service.source ? `

                        <details class="small text-muted mt-3">

                            <summary>

                                View information source

                            </summary>

                            <p class="text-break mt-2 mb-0">

                                ${escapeText(service.source)}

                            </p>

                        </details>

                    ` : ""}

                </div>

                <div class="simulation-note mt-4">

                    <i class="bi bi-info-circle me-1"
                       aria-hidden="true"></i>

                    Unofficial academic prototype.

                    No actual government applications,
                    payments or appointments are processed.

                </div>

            `;

            initializeChecklist(service);

            const printButton =
                document.getElementById("print-service");

            if (printButton) {

                printButton.addEventListener(
                    "click",
                    function () {

                        printServiceRequirements(service);

                    }
                );

            }

        }

        /* ==========================================
           CHECKLIST FUNCTIONALITY
        ========================================== */

        function initializeChecklist(service) {

            const checkboxes = Array.from(

                serviceDetails.querySelectorAll(
                    "[data-document-index]"
                )

            );

            if (checkboxes.length === 0) return;

            const resetButton =
                document.getElementById("reset-checklist");

            checkboxes.forEach(checkbox => {

                checkbox.addEventListener(
                    "change",
                    function () {

                        const saved = saveCurrentChecklist();

                        updateChecklistProgress();

                        if (!saved) {

                            showFeedback(

                                "Progress is available for this visit, but browser storage is unavailable."

                            );

                        }

                    }
                );

            });

            if (resetButton) {

                resetButton.addEventListener(
                    "click",
                    function () {

                        checkboxes.forEach(checkbox => {

                            checkbox.checked = false;

                        });

                        const saved = saveCurrentChecklist();

                        updateChecklistProgress();

                        showFeedback(

                            saved

                                ? "Your document checklist has been reset."

                                : "Checklist reset for this visit. Browser storage is unavailable."

                        );

                    }
                );

            }

            function saveCurrentChecklist() {

                const checkedDocuments = checkboxes

                    .filter(checkbox => checkbox.checked)

                    .map(checkbox =>
                        Number(checkbox.dataset.documentIndex)
                    );

                return saveChecklist(
                    service.id,
                    checkedDocuments
                );

            }

            function updateChecklistProgress() {

                const completed = checkboxes.filter(
                    checkbox => checkbox.checked
                ).length;

                const total = checkboxes.length;

                const percentage = Math.round(
                    (completed / total) * 100
                );

                const count =
                    document.getElementById("checklist-count");

                const progress =
                    document.getElementById("checklist-progress");

                const progressBar =
                    document.getElementById("checklist-progress-bar");

                const completeMessage =
                    document.getElementById("checklist-complete");

                if (count) {

                    count.textContent =
                        `${completed} of ${total} prepared`;

                }

                if (progress) {

                    progress.setAttribute(
                        "aria-valuenow",
                        String(percentage)
                    );

                    progress.setAttribute(
                        "aria-valuetext",
                        `${completed} of ${total} preparation items completed`
                    );

                }

                if (progressBar) {

                    progressBar.style.width =
                        `${percentage}%`;

                    progressBar.textContent =
                        percentage >= 25
                            ? `${percentage}%`
                            : "";

                    progressBar.classList.toggle(
                        "bg-success",
                        percentage === 100
                    );

                }

                if (completeMessage) {

                    completeMessage.hidden =
                        completed !== total;

                }

            }

            updateChecklistProgress();

        }

        /* ==========================================
           FEEDBACK
        ========================================== */

        function showFeedback(message) {

            if (!feedback) return;

            clearTimeout(feedbackTimer);

            feedback.className = "info-box mt-3";

            feedback.setAttribute("role", "status");

            feedback.textContent = message;

            feedback.hidden = false;

            feedbackTimer = setTimeout(function () {

                feedback.hidden = true;

            }, 4000);

        }

        function clearServiceFeedback() {

            clearTimeout(feedbackTimer);

            if (feedback) {

                feedback.hidden = true;

                feedback.textContent = "";

            }

        }

        /* ==========================================
           SERVICE URL AND BROWSER NAVIGATION
        ========================================== */

        function updateServiceURL(serviceID) {

            try {

                const url = new URL(
                    window.location.href
                );

                if (
                    url.searchParams.get("service") === serviceID
                ) {

                    return;

                }

                url.searchParams.set(
                    "service",
                    serviceID
                );

                window.history.pushState(
                    {},
                    "",
                    url
                );

            } catch (error) {

                console.warn(

                    "The service URL could not be updated.",

                    error

                );

            }

        }

        window.addEventListener(
            "popstate",
            function () {

                const currentParams = new URLSearchParams(
                    window.location.search
                );

                const currentID =
                    currentParams.get("service");

                activeService = services.find(

                    service => service.id === currentID

                ) || services[0];

                clearServiceFeedback();

                renderServiceList();

                renderServiceDetails(activeService);

            }
        );

        /* ==========================================
           SYNCHRONIZE SAVED CHECKLISTS
        ========================================== */

        window.addEventListener(
            "storage",
            function (event) {

                if (

                    event.key === getChecklistKey(activeService.id) ||

                    event.key === null

                ) {

                    renderServiceDetails(activeService);

                }

            }
        );

        window.addEventListener(
            "pageshow",
            function (event) {

                if (event.persisted) {

                    renderServiceDetails(activeService);

                }

            }
        );

    }

    /* ==============================================
       LOCAL STORAGE
    ============================================== */

    function getChecklistKey(serviceID) {

        return personalStorageKey(`dvs-checklist-${serviceID}`);

    }

    function loadChecklist(serviceID) {

        try {

            const saved = localStorage.getItem(
                getChecklistKey(serviceID)
            );

            const parsed = saved
                ? JSON.parse(saved)
                : [];

            if (!Array.isArray(parsed)) {

                return [];

            }

            return [...new Set(

                parsed.filter(index =>

                    Number.isInteger(index) &&
                    index >= 0

                )

            )];

        } catch (error) {

            return [];

        }

    }

    function saveChecklist(serviceID, documents) {

        try {

            localStorage.setItem(

                getChecklistKey(serviceID),

                JSON.stringify(documents)

            );

            return true;

        } catch (error) {

            console.warn(

                "Checklist progress could not be saved.",

                error

            );

            return false;

        }

    }

    /* ==============================================
       SERVICE AVAILABILITY
    ============================================== */

    function getAvailability(type) {

        const normalized =
            String(type || "").toLowerCase();

        const configured =

            typeof SERVICE_TYPES !== "undefined"

                ? SERVICE_TYPES[type]

                : null;

        let result;

        if (

            normalized.includes("hybrid") ||

            normalized.includes("preparation") ||

            normalized.includes("preapply")

        ) {

            result = {

                label: "Online & in-person",

                className: "status-hybrid",

                icon: "bi bi-laptop"

            };

        } else if (normalized.includes("multiple")) {

            result = {

                label: "Multiple options (check requirements)",

                className: "status-online",

                icon: "bi bi-arrow-left-right"

            };

        } else if (normalized.includes("online")) {

            result = {

                label: "Online available",

                className: "status-online",

                icon: "bi bi-globe"

            };

        } else if (

            normalized.includes("person") ||

            normalized.includes("office")

        ) {

            result = {

                label: "In-person visit required",

                className: "status-in-person",

                icon: "bi bi-building"

            };

        } else {

            result = {

                label: "Check available service options",

                className: "status-hybrid",

                icon: "bi bi-info-circle"

            };

        }

        if (configured) {

            if (typeof configured === "string") {

                result.label = configured;

            } else {

                result.label =
                    configured.label || result.label;

                result.className =

                    configured.className ||

                    configured.badgeClass ||

                    result.className;

                if (configured.icon) {

                    result.icon = getIcon(configured.icon);

                }

            }

        }

        result.className = escapeText(result.className);

        return result;

    }

    /* ==============================================
       SERVICE EXPLANATIONS
    ============================================== */

    function getServiceExplanation(service) {

        const explanations = {

            "license-renewal":

                "You can prepare your renewal application online. Most regular license renewals require an office visit to complete the transaction.",

            "real-id":

                "Review your document requirements and prepare your application before visiting a participating licensing office.",

            "replace-license":

                "Explore online application options and prepare the required information. Additional in-person steps may be required.",

            "address-change":

                "Prepare the information needed for an address update. Review the official requirements for your credential type.",

            "registration-renewal":

                "Vehicle registration renewal may be completed online or through an available local processing option.",

            "title-transfer":

                "Online application and in-person processing options may be available depending on the ownership transfer.",

            "disability-permit":

                "Review the official application and certification requirements. Do not submit medical information through this prototype.",

            "license-plates":

                "Available application methods depend on the type of plate and the requested transaction.",

            "vehicle-registration":

                "Prepare the required ownership and insurance information before completing the appropriate registration process.",

            "road-test":

                "You can prepare and schedule your road test online, but the driving skills test must be completed in person at an authorized exam station."

        };

        if (explanations[service.id]) {

            return explanations[service.id];

        }

        if (

            typeof SERVICE_TYPES !== "undefined" &&

            SERVICE_TYPES[service.type]?.description

        ) {

            return SERVICE_TYPES[service.type].description;

        }

        return "Review the available service options and official requirements before continuing.";

    }

    /* ==============================================
       ONLINE WORKFLOW DESCRIPTIONS
    ============================================== */

    function getWorkflowDescription(serviceID) {

        const descriptions = {

            "license-renewal":

                "Explore a simulated license pre-application. Select driver's license renewal when completing the sample form.",

            "real-id":

                "Explore the application preparation process. Select REAL ID application when completing the sample form.",

            "replace-license":

                "Prepare a sample replacement request using fictional identification information.",

            "address-change":

                "Explore the address-change process using predefined fictional addresses.",

            "registration-renewal":

                "Complete a simulated vehicle registration renewal using sample vehicle information. No actual payment is required."

        };

        return descriptions[serviceID] ||

            "Explore the available demonstration workflow using fictional information.";

    }

    /* ==============================================
       OFFICIAL RESOURCE LABELS
    ============================================== */

    function getOfficialLinkLabel(serviceID) {

        const labels = {

            "license-renewal":
                "Official license renewal requirements",

            "real-id":
                "Official REAL ID document guide",

            "replace-license":
                "Official license replacement information",

            "address-change":
                "Official license and address-change information",

            "registration-renewal":
                "Official vehicle tab renewal information",

            "title-transfer":
                "Official title and registration requirements",

            "disability-permit":
                "Official disability parking application",

            "license-plates":
                "Official license plate information",

            "vehicle-registration":
                "Official vehicle registration requirements",

            "road-test":
                "Official Minnesota driver's manual"

        };

        return labels[serviceID] ||

            "Official service requirements";

    }

    /* ==============================================
       PRINT SERVICE REQUIREMENTS
    ============================================== */

    function printServiceRequirements(service) {

        const printWindow = window.open(

            "",

            "_blank",

            "width=800,height=750"

        );

        if (!printWindow) {

            window.print();

            return;

        }

        const doc = printWindow.document;

        doc.title = `${service.title} - MN DVS Prototype`;

        const style = doc.createElement("style");

        style.textContent = `

            body {
                font-family: Arial, sans-serif;
                color: #243447;
                line-height: 1.6;
                max-width: 760px;
                margin: 35px auto;
                padding: 20px;
            }

            h1, h2 {
                color: #003865;
            }

            h1 {
                font-size: 26px;
                margin-bottom: 10px;
            }

            h2 {
                font-size: 19px;
                margin-top: 25px;
            }

            li {
                margin-bottom: 8px;
            }

            .notice {
                border: 2px solid #003865;
                padding: 12px;
                margin: 20px 0;
                font-size: 13px;
            }

            .checklist-item {
                border-bottom: 1px solid #ddd;
                padding: 10px 0;
            }

            .source {
                overflow-wrap: anywhere;
                font-size: 12px;
            }

            @media print {

                body {
                    margin: 0;
                    padding: 0;
                }

                h2 {
                    break-after: avoid;
                }

                .checklist-item {
                    break-inside: avoid;
                }

            }

        `;

        doc.head.appendChild(style);

        function addText(tag, content, className) {

            const element = doc.createElement(tag);

            element.textContent = content;

            if (className) {

                element.className = className;

            }

            doc.body.appendChild(element);

            return element;

        }

        function addList(items, ordered = false) {

            const list = doc.createElement(
                ordered ? "ol" : "ul"
            );

            items.forEach(item => {

                const li = doc.createElement("li");

                li.textContent = item;

                list.appendChild(li);

            });

            doc.body.appendChild(list);

        }

        addText(

            "h1",

            "Minnesota DVS — Service Preparation"

        );

        addText(

            "p",

            "ACADEMIC PROTOTYPE — NOT AN OFFICIAL GOVERNMENT DOCUMENT",

            "notice"

        );

        addText("h2", service.title);

        addText("p", service.description || "");

        addText(

            "p",

            `Prepared on: ${new Date().toLocaleDateString("en-US")}`

        );

        addText("h2", "Application process");

        if (

            Array.isArray(service.steps) &&

            service.steps.length > 0

        ) {

            addList(service.steps, true);

        } else {

            addText(

                "p",

                "Consult the official service requirements."

            );

        }

        addText("h2", "Document checklist");

        const documents = Array.isArray(service.documents)

            ? service.documents

            : [];

        const savedDocuments = loadChecklist(service.id);

        const currentCheckboxes = Array.from(

            document.querySelectorAll(
                "#service-details [data-document-index]"
            )

        );

        const checkedDocuments = currentCheckboxes.length > 0

            ? currentCheckboxes

                .filter(item => item.checked)

                .map(item => Number(item.dataset.documentIndex))

            : savedDocuments;

        documents.forEach((item, index) => {

            addText(

                "div",

                `${checkedDocuments.includes(index) ? "[X]" : "[ ]"} ${item}`,

                "checklist-item"

            );

        });

        if (documents.length === 0) {

            addText(

                "p",

                "Review official document requirements."

            );

        }

        const preparedCount = documents.filter(

            (_, index) => checkedDocuments.includes(index)

        ).length;

        addText(

            "p",

            `${preparedCount} of ${documents.length} preparation items marked complete.`

        );

        addText(

            "p",

            "Some documents may only apply to certain applicants. This checklist does not establish official eligibility."

        );

        addText("h2", "Fees and payment");

        addText(

            "p",

            service.fee ||

            "Fees vary depending on the transaction."

        );

        const notes = Array.isArray(service.notes)

            ? service.notes

            : service.notes

                ? [service.notes]

                : [];

        if (notes.length > 0) {

            addText("h2", "Important information");

            addList(notes);

        }

        const officialURL = safeURL(service.officialUrl);

        if (officialURL) {

            addText("h2", "Official information");

            addText("p", officialURL, "source");

        }

        addText(

            "p",

            "Verify all requirements, fees and eligibility with the official service provider before visiting. No actual government application, payment or appointment has been submitted.",

            "notice"

        );

        addText(

            "p",

            "Metropolitan State University | ICS 377 | Fall 2026"

        );

        printWindow.focus();

        setTimeout(function () {

            printWindow.print();

        }, 250);

    }

    /* ==============================================
       SAFE URL HANDLING
    ============================================== */

    function safeURL(value) {

        if (!value) return "";

        try {

            const url = new URL(value);

            if (

                url.protocol === "https:" ||

                url.protocol === "http:"

            ) {

                return url.href;

            }

            return "";

        } catch (error) {

            return "";

        }

    }

    /* ==============================================
       ICON FORMATTING
    ============================================== */

    function getIcon(value) {

        const icon = String(

            value || "bi-info-circle"

        ).trim();

        const classes = icon.split(/\s+/);

        const valid = classes.every(

            item => /^[a-zA-Z0-9-]+$/.test(item)

        );

        if (!valid) {

            return "bi bi-info-circle";

        }

        if (classes.includes("bi")) {

            return escapeText(icon);

        }

        return `bi ${escapeText(icon)}`;

    }

    /* ==============================================
       SAFE HTML TEXT
    ============================================== */

    function escapeText(value) {

        return String(value ?? "")

            .replace(/&/g, "&amp;")

            .replace(/</g, "&lt;")

            .replace(/>/g, "&gt;")

            .replace(/"/g, "&quot;")

            .replace(/'/g, "&#039;");

    }

})();

/* ---------- End of Service Functionality ---------- */
