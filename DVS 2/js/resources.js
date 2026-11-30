
/* ==================================================
   MN DVS - High-Fidelity Prototype
   ICS 377 - Interaction Design with User Experience

   Resources and Help Page
   Document Checklists and Frequently Asked Questions
================================================== */

"use strict";

document.addEventListener("DOMContentLoaded", function () {

    const get = id => document.getElementById(id);

    const serviceSelect = get("resource-service-select");

    if (!serviceSelect) return;

    const services = typeof DVS_SERVICES !== "undefined"
        ? DVS_SERVICES
        : [];

    let selectedService = null;

    let checkedDocuments = new Set();

    let storageAvailable = true;

    /* ==========================================
       1. POPULATE SERVICE OPTIONS
    ========================================== */

    function populateServices() {

        serviceSelect.replaceChildren();

        const placeholder = document.createElement("option");

        placeholder.value = "";

        placeholder.textContent = "Select a service";

        serviceSelect.appendChild(placeholder);

        const sortedServices = [...services].sort((a, b) =>
            a.title.localeCompare(b.title)
        );

        sortedServices.forEach(service => {

            const option = document.createElement("option");

            option.value = service.id;

            option.textContent = service.title;

            serviceSelect.appendChild(option);

        });

        if (!services.length) {

            serviceSelect.disabled = true;

            get("resource-checklist-placeholder").textContent =
                "Service information is currently unavailable.";

        }

    }

    /* ==========================================
       2. CHECKLIST STORAGE
    ========================================== */

    function getStorageKey() {

        if (!selectedService) return null;

        return personalStorageKey(`dvs-checklist-${selectedService.id}`);

    }

    function loadChecklist() {

        if (!selectedService) return;

        try {

            const saved = JSON.parse(
                localStorage.getItem(getStorageKey()) || "[]"
            );

            const total = selectedService.documents?.length || 0;

            checkedDocuments = new Set(
                Array.isArray(saved)
                    ? saved.filter(index =>
                        Number.isInteger(index) &&
                        index >= 0 &&
                        index < total
                    )
                    : []
            );

            storageAvailable = true;

        } catch (error) {

            console.warn(
                "Checklist storage unavailable.",
                error
            );

            storageAvailable = false;

        }

    }

    function saveChecklist() {

        if (!selectedService) return false;

        try {

            localStorage.setItem(
                getStorageKey(),
                JSON.stringify(
                    [...checkedDocuments].sort((a, b) => a - b)
                )
            );

            storageAvailable = true;

            return true;

        } catch (error) {

            console.warn(
                "Unable to save checklist.",
                error
            );

            storageAvailable = false;

            return false;

        }

    }

    /* ==========================================
       3. CHECKLIST PROGRESS
    ========================================== */

    function updateProgress() {

        if (!selectedService) return;

        const total =
            selectedService.documents?.length || 0;

        const completed = checkedDocuments.size;

        const percentage = total
            ? Math.round((completed / total) * 100)
            : 0;

        const progressText =
            `${completed} of ${total} items ready`;

        const storageNotice = storageAvailable
            ? ""
            : " — Progress could not be saved in your browser.";

        get("resource-checklist-count").textContent =
            progressText + storageNotice;

        get("resource-progress-bar").style.width =
            `${percentage}%`;

        const progress = get("resource-checklist-progress");

        progress.setAttribute(
            "aria-valuenow",
            String(percentage)
        );

        progress.setAttribute(
            "aria-valuetext",
            progressText
        );

        get("resource-checklist-complete").hidden =
            total === 0 || completed !== total;

    }

    /* ==========================================
       4. RENDER DOCUMENT CHECKLIST
    ========================================== */

    function renderDocuments() {

        if (!selectedService) return;

        const container = get("resource-document-list");

        container.replaceChildren();

        const documents = selectedService.documents || [];

        if (!documents.length) {

            const message = document.createElement("p");

            message.className = "text-muted";

            message.textContent =
                "No document checklist is available for this service. Review the official requirements.";

            container.appendChild(message);

            return;

        }

        documents.forEach((documentText, index) => {

            const item = document.createElement("div");

            item.className = "checklist-item";

            const checkbox = document.createElement("input");

            checkbox.type = "checkbox";

            checkbox.className = "form-check-input";

            checkbox.id = `resource-document-${index}`;

            checkbox.dataset.documentIndex = String(index);

            checkbox.checked = checkedDocuments.has(index);

            const label = document.createElement("label");

            label.htmlFor = checkbox.id;

            label.textContent = documentText;

            checkbox.addEventListener("change", function () {

                if (checkbox.checked) {

                    checkedDocuments.add(index);

                } else {

                    checkedDocuments.delete(index);

                }

                saveChecklist();

                updateProgress();

            });

            item.append(checkbox, label);

            container.appendChild(item);

        });

    }

    /* ==========================================
       5. SYNCHRONIZE CHECKLIST CONTROLS
    ========================================== */

    function synchronizeChecklist() {

        if (!selectedService) return;

        loadChecklist();

        const checkboxes = get("resource-document-list")
            .querySelectorAll("input[data-document-index]");

        checkboxes.forEach(checkbox => {

            const index = Number(
                checkbox.dataset.documentIndex
            );

            checkbox.checked = checkedDocuments.has(index);

        });

        updateProgress();

    }

    /* ==========================================
       6. SERVICE NOTES
    ========================================== */

    function getServiceNotes(service) {

        if (!service) return [];

        if (Array.isArray(service.notes)) {

            return service.notes;

        }

        return service.notes
            ? [service.notes]
            : [];

    }

    function renderServiceNotes() {

        const notesContainer = get("resource-checklist-notes");

        notesContainer.replaceChildren();

        const notes = getServiceNotes(selectedService);

        if (!notes.length) {

            notesContainer.hidden = true;

            return;

        }

        const heading = document.createElement("strong");

        heading.textContent = "Important information";

        const list = document.createElement("ul");

        list.className = "mb-0 mt-2";

        notes.forEach(note => {

            const item = document.createElement("li");

            item.textContent = note;

            list.appendChild(item);

        });

        notesContainer.append(heading, list);

        notesContainer.hidden = false;

    }

    /* ==========================================
       7. DISPLAY SELECTED SERVICE
    ========================================== */

    function renderChecklist(serviceId) {

        selectedService = services.find(
            service => service.id === serviceId
        ) || null;

        checkedDocuments = new Set();

        const placeholder = get(
            "resource-checklist-placeholder"
        );

        const content = get(
            "resource-checklist-content"
        );

        const serviceLink = get(
            "resource-service-link"
        );

        if (!selectedService) {

            placeholder.hidden = false;

            content.hidden = true;

            serviceLink.hidden = true;

            serviceLink.removeAttribute("href");

            return;

        }

        placeholder.hidden = true;

        content.hidden = false;

        get("resource-checklist-title").textContent =
            selectedService.title;

        get("resource-checklist-description").textContent =
            selectedService.description || "";

        loadChecklist();

        renderDocuments();

        renderServiceNotes();

        updateProgress();

        const page = selectedService.category === "vehicles"
            ? "vehicles.html"
            : "licenses.html";

        serviceLink.href =
            `${page}?service=${encodeURIComponent(selectedService.id)}`;

        serviceLink.hidden = false;

    }

    /* ==========================================
       8. SERVICE SELECTION AND URL
    ========================================== */

    function updateServiceURL(serviceId) {

        const url = new URL(window.location.href);

        if (serviceId) {

            url.searchParams.set(
                "service",
                serviceId
            );

        } else {

            url.searchParams.delete("service");

        }

        try {

            history.replaceState(
                history.state,
                "",
                url.toString()
            );

        } catch (error) {

            console.warn(
                "Unable to update page URL.",
                error
            );

        }

    }

    function restoreServiceFromURL() {

        const params = new URLSearchParams(
            window.location.search
        );

        const requestedService = params.get("service");

        const validService = services.find(
            service => service.id === requestedService
        );

        if (validService) {

            serviceSelect.value = validService.id;

            renderChecklist(validService.id);

        } else {

            serviceSelect.value = "";

            renderChecklist("");

        }

    }

    serviceSelect.addEventListener(
        "change",
        function () {

            renderChecklist(this.value);

            updateServiceURL(this.value);

        }
    );

    /* ==========================================
       9. RESET CHECKLIST
    ========================================== */

    get("reset-resource-checklist").addEventListener(
        "click",
        function () {

            if (!selectedService) return;

            checkedDocuments.clear();

            const checkboxes = get("resource-document-list")
                .querySelectorAll("input[type='checkbox']");

            checkboxes.forEach(checkbox => {

                checkbox.checked = false;

            });

            saveChecklist();

            updateProgress();

        }
    );

    /* ==========================================
       10. PRINT CHECKLIST
    ========================================== */

    get("print-resource-checklist").addEventListener(
        "click",
        function () {

            if (!selectedService) return;

            const printWindow = window.open(
                "",
                "_blank",
                "width=850,height=700"
            );

            if (!printWindow) {

                window.print();

                return;

            }

            const doc = printWindow.document;

            doc.documentElement.lang = "en";

            doc.title =
                "DVS Document Preparation Checklist";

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

                h1 {
                    font-size: 26px;
                }

                h2 {
                    font-size: 20px;
                }

                li {
                    margin-bottom: 14px;
                    list-style: none;
                }

                ul {
                    padding-left: 0;
                }

                a {
                    color: #003865;
                    overflow-wrap: anywhere;
                }

                .notice {
                    border: 1px solid #999;
                    padding: 15px;
                    margin-top: 30px;
                    font-size: 14px;
                }

                @media print {
                    body {
                        margin: 0;
                        padding: 0;
                    }
                }
            `;

            doc.head.appendChild(style);

            function addText(
                tag,
                value,
                parent = doc.body
            ) {

                const element = doc.createElement(tag);

                element.textContent = value;

                parent.appendChild(element);

                return element;

            }

            addText(
                "h1",
                "DVS Document Preparation Checklist"
            );

            addText(
                "h2",
                selectedService.title
            );

            addText(
                "p",
                selectedService.description || ""
            );

            addText(
                "p",
                `Prepared on: ${new Date().toLocaleDateString(
                    "en-US",
                    {
                        timeZone: "America/Chicago"
                    }
                )}`
            );

            const documents = selectedService.documents || [];

            addText(
                "p",
                `${checkedDocuments.size} of ${documents.length} items marked ready`
            );

            const list = doc.createElement("ul");

            documents.forEach((item, index) => {

                const marker = checkedDocuments.has(index)
                    ? "☑"
                    : "☐";

                addText(
                    "li",
                    `${marker} ${item}`,
                    list
                );

            });

            doc.body.appendChild(list);

            const notes = getServiceNotes(selectedService);

            if (notes.length) {

                addText(
                    "h2",
                    "Important information"
                );

                notes.forEach(note => {

                    addText("p", note);

                });

            }

            if (selectedService.officialUrl) {

                try {

                    const officialURL = new URL(
                        selectedService.officialUrl
                    );

                    if (officialURL.protocol === "https:") {

                        addText(
                            "h2",
                            "Official requirements"
                        );

                        const link = doc.createElement("a");

                        link.href = officialURL.href;

                        link.textContent = officialURL.href;

                        doc.body.appendChild(link);

                    }

                } catch (error) {

                    console.warn(
                        "Official resource URL unavailable.",
                        error
                    );

                }

            }

            const notice = addText(
                "p",
                "Unofficial academic prototype — Metropolitan State University. This checklist does not verify document eligibility. Confirm all requirements with Minnesota DVS or the appropriate service provider."
            );

            notice.className = "notice";

            printWindow.focus();

            printWindow.print();

        }
    );

    /* ==========================================
       11. FREQUENTLY ASKED QUESTIONS
    ========================================== */

    const faqs = [

        /* ---------- Appointments ---------- */

        {
            category: "appointments",

            question:
                "Do I need an appointment to visit a DVS office?",

            answer:
                "Appointment requirements depend on the office and service. Some offices accept walk-ins, while others require or recommend appointments. Confirm availability with your selected office.",

            link: "locations.html",

            linkText: "Compare office locations"

        },

        {
            category: "appointments",

            question:
                "How do I schedule an appointment?",

            answer:
                "Select your service, choose a compatible office, select a date and time, and review your selections. Confirming creates a demonstration appointment saved in your browser.",

            link: "appointments.html",

            linkText: "Schedule a demo appointment"

        },

        {
            category: "appointments",

            question:
                "Can I reschedule or cancel my appointment?",

            answer:
                "Yes. Open Manage appointments to review your saved demonstration appointments. Select an upcoming appointment and choose the reschedule or cancel option.",

            link: "manage-appointments.html",

            linkText: "Manage appointments"

        },

        {
            category: "appointments",

            question:
                "What should I bring to my appointment?",

            answer:
                "Required documents depend on your selected service. Use the document preparation checklist to review applicable identification, supporting documents and payment requirements.",

            link: "#checklists",

            linkText: "Prepare your documents"

        },

        {
            category: "appointments",

            question:
                "Will I receive an appointment confirmation?",

            answer:
                "The prototype generates a demonstration confirmation reference and appointment summary. No official reservation or government confirmation email is created.",

            link: "manage-appointments.html",

            linkText: "View saved appointments"

        },

        /* ---------- Licenses and IDs ---------- */

        {
            category: "licenses",

            question:
                "What documents do I need for a REAL ID?",

            answer:
                "REAL ID generally requires qualifying proof of identity, date of birth and lawful U.S. presence, two qualifying Minnesota residency documents, and knowledge of your Social Security number, subject to applicable exceptions. Additional documents may be required for legal name changes.",

            link: "licenses.html?service=real-id",

            linkText: "Review REAL ID requirements"

        },

        {
            category: "licenses",

            question:
                "Can I renew my driver's license online?",

            answer:
                "Most regular Minnesota driver's license renewals require an office visit. Online preparation may be available before completing the required in-person steps. Confirm current eligibility and renewal requirements through the official service provider.",

            link: "licenses.html?service=license-renewal",

            linkText: "Explore license renewal"

        },

        {
            category: "licenses",

            question:
                "What should I do if I lose my driver's license?",

            answer:
                "Review the replacement license requirements and determine which documents and service options apply to your circumstances. Some offices have restrictions on the types of replacement transactions they process.",

            link: "licenses.html?service=replace-license",

            linkText: "Explore replacement license services"

        },

        {
            category: "licenses",

            question:
                "How do I prepare for my first driver's license?",

            answer:
                "Review the applicable driver education, knowledge test, instruction permit, supervised driving and road test requirements. Requirements vary by age and driving experience.",

            link: "#first-time-drivers",

            linkText: "View first-time driver guidance"

        },

        {
            category: "licenses",

            question:
                "How do I prepare for a road test?",

            answer:
                "Review the required permit, identification, vehicle documentation and applicable testing requirements. Confirm that your vehicle meets official road test standards. Road tests must be completed at an authorized exam station.",

            link: "licenses.html?service=road-test",

            linkText: "Review road test requirements"

        },

        /* ---------- Vehicle Services ---------- */

        {
            category: "vehicles",

            question:
                "Can I renew my vehicle tabs online?",

            answer:
                "Eligible Minnesota vehicle registration renewals may be completed through the official online DVS portal. Prepare your registration renewal and insurance information before starting.",

            link: "vehicles.html?service=registration-renewal",

            linkText: "Explore vehicle registration renewal"

        },

        {
            category: "vehicles",

            question:
                "What documents are needed for a vehicle title transfer?",

            answer:
                "Requirements depend on the vehicle and ownership circumstances. Common documents may include the completed vehicle title, ownership information, identification and applicable supporting documents.",

            link: "vehicles.html?service=title-transfer",

            linkText: "Review vehicle title requirements"

        },

        {
            category: "vehicles",

            question:
                "How do I replace lost or damaged license plates?",

            answer:
                "Review the applicable replacement plate requirements and determine whether your transaction can be completed online or requires an office visit.",

            link: "vehicles.html?service=license-plates",

            linkText: "Explore license plate services"

        },

        /* ---------- Office Locations ---------- */

        {
            category: "locations",

            question:
                "How do I find a DVS office?",

            answer:
                "Search the offices included in this prototype by city, ZIP code or office name. You can also filter offices by service and compare published hours and simulated wait times. The prototype covers selected metro-area offices rather than every Minnesota DVS location.",

            link: "locations.html",

            linkText: "Find an office"

        },

        {
            category: "locations",

            question:
                "Are the displayed wait times live?",

            answer:
                "No. Wait times are simulated for academic demonstration purposes. They update periodically to illustrate how a future real-time wait tracking system could work. They do not represent actual office queues or confirm that an office is currently open.",

            link: "locations.html",

            linkText: "Explore the wait-time feature"

        },

        {
            category: "locations",

            question:
                "Do all DVS offices offer the same services?",

            answer:
                "No. Service availability varies between licensing offices, deputy registrars and examination stations. Select your required service to identify compatible offices and confirm individual restrictions before visiting.",

            link: "locations.html",

            linkText: "Filter offices by service"

        },

        {
            category: "locations",

            question:
                "How can I check office hours?",

            answer:
                "Office cards display published hours when available. Verify current hours, holiday closures and service availability with the official office before visiting.",

            link: "locations.html",

            linkText: "View office information"

        },

        /* ---------- General Information ---------- */

        {
            category: "general",

            question:
                "Is this the official Minnesota DVS website?",

            answer:
                "No. This website is an academic interaction design prototype created for Metropolitan State University. It demonstrates potential improvements to DVS service navigation and appointment planning."

        },

        {
            category: "general",

            question:
                "Where is my appointment information stored?",

            answer:
                "Demonstration appointments and checklist selections are stored locally in your browser. They are not submitted to Minnesota DVS or synchronized across devices. Appointment and checklist records are shared within the same browser and are not private to individual demonstration accounts."

        },

        {
            category: "general",

            question:
                "Can I complete an official government transaction here?",

            answer:
                "No. This prototype demonstrates service interactions only. Its online services, applications and appointments are simulated. Official applications, payments and appointments must be completed through authorized Minnesota DVS channels.",

            link: "#forms",

            linkText: "Find official government resources"

        },

        {
            category: "general",

            question:
                "How can I request accessibility accommodations?",

            answer:
                "Contact the appropriate DVS office before visiting to discuss your accessibility or testing accommodation needs. Available accommodations may depend on the office and service.",

            link: "#accessibility",

            linkText: "View accessibility resources"

        },

        {
            category: "general",

            question:
                "Is language assistance available?",

            answer:
                "Contact the appropriate office to confirm available interpretation services, translated materials and testing language options.",

            link: "#accessibility",

            linkText: "View language assistance information"

        }

    ];

    /* ==========================================
       12. FAQ SEARCH AND FILTERING
    ========================================== */

    const faqSearch = get("faq-search");

    const faqCategory = get("faq-category");

    const faqList = get("faq-list");

    function normalizeFAQSearch(value) {

        return String(value || "")
            .toLowerCase()
            .replace(/[’']/g, "")
            .replace(/[^a-z0-9\s]/g, " ")
            .replace(/\s+/g, " ")
            .trim();

    }

    function renderFAQs() {

        const query = normalizeFAQSearch(
            faqSearch.value
        );

        const category = faqCategory.value;

        const keywords = query
            .split(" ")
            .filter(Boolean);

        const results = faqs.filter(faq => {

            const matchesCategory =
                category === "all" ||
                faq.category === category;

            const searchableText = normalizeFAQSearch(
                [
                    faq.question,
                    faq.answer,
                    faq.category,
                    faq.linkText || ""
                ].join(" ")
            );

            const matchesSearch = keywords.every(
                keyword => searchableText.includes(keyword)
            );

            return matchesCategory && matchesSearch;

        });

        faqList.replaceChildren();

        get("faq-results-count").textContent =
            `${results.length} of ${faqs.length} questions`;

        get("faq-empty-state").hidden =
            results.length !== 0;

        faqList.hidden =
            results.length === 0;

        results.forEach(faq => {

            const index = faqs.indexOf(faq);

            const headingId =
                `faq-heading-${index}`;

            const collapseId =
                `faq-answer-${index}`;

            const item = document.createElement("div");

            item.className =
                "accordion-item mb-2";

            const heading = document.createElement("h3");

            heading.className =
                "accordion-header";

            heading.id = headingId;

            const button = document.createElement("button");

            button.type = "button";

            button.className =
                "accordion-button collapsed";

            button.setAttribute(
                "data-bs-toggle",
                "collapse"
            );

            button.setAttribute(
                "data-bs-target",
                `#${collapseId}`
            );

            button.setAttribute(
                "aria-expanded",
                "false"
            );

            button.setAttribute(
                "aria-controls",
                collapseId
            );

            button.textContent = faq.question;

            heading.appendChild(button);

            const collapse = document.createElement("div");

            collapse.id = collapseId;

            collapse.className =
                "accordion-collapse collapse";

            collapse.setAttribute(
                "aria-labelledby",
                headingId
            );

            const body = document.createElement("div");

            body.className =
                "accordion-body";

            const answer = document.createElement("p");

            answer.textContent = faq.answer;

            answer.className = faq.link
                ? "mb-3"
                : "mb-0";

            body.appendChild(answer);

            if (faq.link) {

                const link = document.createElement("a");

                link.href = faq.link;

                link.className = "service-link";

                link.textContent = faq.linkText + " ";

                const icon = document.createElement("i");

                icon.className =
                    "bi bi-arrow-right ms-1";

                icon.setAttribute(
                    "aria-hidden",
                    "true"
                );

                link.appendChild(icon);

                body.appendChild(link);

            }

            collapse.appendChild(body);

            item.append(heading, collapse);

            faqList.appendChild(item);

        });

    }

    /* ==========================================
       13. RESET FAQ FILTERS
    ========================================== */

    function resetFAQFilters() {

        faqSearch.value = "";

        faqCategory.value = "all";

        renderFAQs();

        faqSearch.focus();

    }

    faqSearch.addEventListener(
        "input",
        renderFAQs
    );

    faqCategory.addEventListener(
        "change",
        renderFAQs
    );

    get("clear-faq-search").addEventListener(
        "click",
        resetFAQFilters
    );

    get("reset-faq-filters").addEventListener(
        "click",
        resetFAQFilters
    );

    /* ==========================================
       14. CHECKLIST SYNCHRONIZATION
    ========================================== */

    window.addEventListener(
        "storage",
        function (event) {

            if (!selectedService) return;

            if (
                event.key === getStorageKey() ||
                event.key === null
            ) {

                synchronizeChecklist();

            }

        }
    );

    window.addEventListener(
        "pageshow",
        function () {

            if (selectedService) {

                synchronizeChecklist();

            }

        }
    );

    document.addEventListener(
        "visibilitychange",
        function () {

            if (
                !document.hidden &&
                selectedService
            ) {

                synchronizeChecklist();

            }

        }
    );

    window.addEventListener(
        "popstate",
        restoreServiceFromURL
    );

    /* ==========================================
       15. INITIALIZE RESOURCES PAGE
    ========================================== */

    populateServices();

    renderFAQs();

    restoreServiceFromURL();

});

/* ---------- End of Resources Page ---------- */
