
/* ==================================================
   MINNESOTA DVS PROTOTYPE
   Office Locator and Synchronized Queue Simulation
   ICS 377 - Interaction Design with User Experience
================================================== */

(function () {

    "use strict";

    document.addEventListener(
        "DOMContentLoaded",
        initializeLocations
    );

    function initializeLocations() {

        const form = document.getElementById("office-search-form");
        const search = document.getElementById("office-search");
        const serviceFilter = document.getElementById("service-filter");
        const typeFilter = document.getElementById("office-type-filter");
        const sortFilter = document.getElementById("sort-offices");

        const results = document.getElementById("office-results");
        const resultsCount = document.getElementById("office-results-count");
        const emptyState = document.getElementById("office-empty-state");
        const serviceNotice = document.getElementById("selected-service-notice");

        if (!form || !results) return;

        /* ==========================================
           OFFICE DATA VALIDATION
        ========================================== */

        if (
            typeof DVS_OFFICES === "undefined" ||
            typeof DVS_SERVICES === "undefined" ||
            typeof getSharedOfficeWaitTimes !== "function" ||
            typeof refreshSharedWaitTimes !== "function"
        ) {

            if (resultsCount) {

                resultsCount.textContent =
                    "Office information could not be loaded.";

            }

            console.error(
                "Required office data or shared simulation is unavailable."
            );

            return;

        }

        /* ==========================================
           SHARED SIMULATION SETTINGS
        ========================================== */

        const offices = getSharedOfficeWaitTimes();

        const services = DVS_SERVICES;

        const WAIT_STORAGE_KEY = DVS_WAIT_STORAGE_KEY;

        const WAIT_UPDATE_INTERVAL = DVS_WAIT_UPDATE_INTERVAL;

        let lastWaitUpdate = dvsWaitState.updatedAt;

        /* ==========================================
           INITIALIZE FILTERS
        ========================================== */

        search.placeholder = "e.g. Bloomington or 55431";

        services.forEach(service => {

            const option = document.createElement("option");

            option.value = service.id;

            option.textContent =
                service.shortTitle || service.title;

            serviceFilter.appendChild(option);

        });

        const officeTypes = [...new Set(

            offices.map(office => office.officeType)
                .filter(Boolean)

        )].sort();

        officeTypes.forEach(type => {

            const option = document.createElement("option");

            option.value = type;

            option.textContent = type;

            typeFilter.appendChild(option);

        });

        restoreFilters();

        renderOffices();

        displayWaitTimestamp();

        /* ==========================================
           SEARCH AND FILTER EVENTS
        ========================================== */

        form.addEventListener("submit", function (event) {

            event.preventDefault();

            synchronizeWaitTimes();

            displayWaitTimestamp();

            renderOffices();

            updateURL();

        });

        [serviceFilter, typeFilter, sortFilter].forEach(filter => {

            filter.addEventListener("change", function () {

                synchronizeWaitTimes();

                displayWaitTimestamp();

                renderOffices();

                updateURL();

            });

        });

        document.getElementById("reset-filters")
            ?.addEventListener("click", clearFilters);

        document.getElementById("clear-empty-filters")
            ?.addEventListener("click", clearFilters);

        function clearFilters() {

            search.value = "";

            serviceFilter.value = "";

            typeFilter.value = "";

            sortFilter.value = "wait";

            synchronizeWaitTimes();

            displayWaitTimestamp();

            renderOffices();

            updateURL();

        }

        /* ==========================================
           OFFICE SEARCH AND SORTING
        ========================================== */

        function renderOffices() {

            const query = search.value.trim().toLowerCase();

            const selectedService = serviceFilter.value;

            const selectedType = typeFilter.value;

            const filtered = offices.filter(office => {

                const searchableText = [

                    office.name,

                    office.city,

                    office.zip,

                    office.address,

                    office.county

                ].join(" ").toLowerCase();

                const matchesSearch = query

                    .split(/\s+/)

                    .every(word => searchableText.includes(word));

                const matchesService =

                    !selectedService ||

                    supportsService(office, selectedService);

                const matchesType =

                    !selectedType ||

                    office.officeType === selectedType;

                return matchesSearch &&

                    matchesService &&

                    matchesType;

            });

            switch (sortFilter.value) {

                case "name":

                    filtered.sort((a, b) =>

                        a.name.localeCompare(b.name)

                    );

                    break;

                case "city":

                    filtered.sort((a, b) =>

                        a.city.localeCompare(b.city) ||

                        a.name.localeCompare(b.name)

                    );

                    break;

                default:

                    filtered.sort((a, b) =>

                        a.waitTime - b.waitTime ||

                        a.name.localeCompare(b.name)

                    );

                    break;

            }

            resultsCount.textContent =

                `${filtered.length} matching office${filtered.length === 1 ? "" : "s"} found`;

            emptyState.hidden = filtered.length !== 0;

            results.innerHTML = filtered.map(office =>

                createOfficeCard(office)

            ).join("");

            updateServiceNotice();

        }

        function supportsService(office, serviceID) {

            return Array.isArray(office.services) &&

                office.services.includes(serviceID);

        }

        /* ==========================================
           OFFICE CARDS
        ========================================== */

        function createOfficeCard(office) {

            const wait = getWaitStatus(office.waitTime);

            const officeServices = getOfficeServices(office);

            const officialURL = safeURL(

                office.officialUrl || office.source

            );

            const directionsURL = getDirectionsURL(office);

            const appointmentURL = getAppointmentURL(office);

            return `

                <div class="col-md-6 col-xl-4">

                    <article class="office-card h-100 d-flex flex-column">

                        <div class="d-flex align-items-start gap-3 mb-3">

                            <div class="service-icon flex-shrink-0">

                                <i class="bi bi-building"
                                   aria-hidden="true"></i>

                            </div>

                            <div>

                                <h3 class="h5 mb-1">

                                    ${escapeText(office.name)}

                                </h3>

                                <span class="small text-muted">

                                    ${escapeText(
                                        office.officeType || "DVS office"
                                    )}

                                </span>

                            </div>

                        </div>

                        <p class="office-address mb-3">

                            <i class="bi bi-geo-alt me-2"
                               aria-hidden="true"></i>

                            ${escapeText(office.address || "")}

                            <br>

                            <span class="ms-4">

                                ${escapeText(office.city)}, MN

                                ${escapeText(office.zip)}

                            </span>

                        </p>

                        <!-- Simulated Wait Time -->

                        <div class="content-panel mb-3">

                            <div class="small text-muted mb-2">

                                Simulated estimated wait

                            </div>

                            <div class="wait-time ${wait.className}">

                                <i class="bi bi-clock me-2"
                                   aria-hidden="true"></i>

                                <strong class="fs-3">

                                    ${office.waitTime} min

                                </strong>

                            </div>

                            <p class="small mt-2 mb-0">

                                ${escapeText(wait.label)}

                                · Demonstration data

                            </p>

                            <div class="progress mt-3"
                                 role="progressbar"
                                 aria-label="Simulated wait time"
                                 aria-valuemin="0"
                                 aria-valuemax="90"
                                 aria-valuenow="${office.waitTime}"
                                 aria-valuetext="${office.waitTime} minutes">

                                <div
                                    class="progress-bar ${wait.progressClass}"
                                    style="width: ${office.waitTime / 90 * 100}%">

                                </div>

                            </div>

                            <p class="small text-muted mt-2 mb-0">

                                Estimates change with simulated demand.

                            </p>

                            <p class="small text-muted mt-1 mb-0">

                                Not an indication of current office hours.

                            </p>

                        </div>

                        <!-- Office Information -->

                        <div class="office-meta mb-3">

                            <div class="office-meta-item mb-2">

                                <i class="bi bi-calendar-week me-2"
                                   aria-hidden="true"></i>

                                <strong>Published hours</strong>

                                <div class="small text-muted ms-4">

                                    ${formatHours(office.hours)}

                                </div>

                            </div>

                            ${office.phone ? `

                                <div class="office-meta-item mb-2">

                                    <i class="bi bi-telephone me-2"
                                       aria-hidden="true"></i>

                                    ${escapeText(office.phone)}

                                </div>

                            ` : ""}

                        </div>

                        <!-- Available Services -->

                        <h4 class="h6">

                            Available services

                        </h4>

                        <ul class="list-unstyled small mb-3">

                            ${officeServices.slice(0, 4).map(service => `

                                <li class="mb-2">

                                    <i class="bi bi-check-circle text-success me-2"
                                       aria-hidden="true"></i>

                                    ${escapeText(
                                        service.shortTitle || service.title
                                    )}

                                </li>

                            `).join("")}

                            ${officeServices.length > 4 ? `

                                <li class="text-muted">

                                    + ${officeServices.length - 4}
                                    additional services

                                </li>

                            ` : ""}

                            ${officeServices.length === 0 ? `

                                <li class="text-muted">

                                    Confirm services with the office.

                                </li>

                            ` : ""}

                        </ul>

                        <!-- Office Actions -->

                        <div class="mt-auto">

                            <div class="d-grid gap-2">

                                <button
                                    type="button"
                                    class="btn btn-outline-primary"
                                    data-office-details="${escapeText(office.id)}">

                                    <i class="bi bi-info-circle me-2"
                                       aria-hidden="true"></i>

                                    View office details

                                </button>

                                ${appointmentURL ? `

                                    <a
                                        href="${escapeText(appointmentURL)}"
                                        class="btn btn-primary">

                                        <i class="bi bi-calendar-plus me-2"
                                           aria-hidden="true"></i>

                                        Schedule demo appointment

                                    </a>

                                ` : ""}

                            </div>

                            <div class="d-flex flex-wrap gap-3 mt-3 small">

                                <a
                                    href="${escapeText(directionsURL)}"
                                    target="_blank"
                                    rel="noopener noreferrer">

                                    <i class="bi bi-sign-turn-right me-1"
                                       aria-hidden="true"></i>

                                    Get directions

                                    <span class="visually-hidden">
                                        (opens in a new tab)
                                    </span>

                                </a>

                                ${officialURL ? `

                                    <a
                                        href="${escapeText(officialURL)}"
                                        target="_blank"
                                        rel="noopener noreferrer">

                                        Official office information

                                        <i class="bi bi-box-arrow-up-right"
                                           aria-hidden="true"></i>

                                        <span class="visually-hidden">
                                            (opens in a new tab)
                                        </span>

                                    </a>

                                ` : ""}

                            </div>

                        </div>

                    </article>

                </div>

            `;

        }

        /* ==========================================
           WAIT TIME CLASSIFICATION
        ========================================== */

        function getWaitStatus(minutes) {

            if (minutes === 0) {

                return {

                    className: "wait-short",

                    progressClass: "bg-success",

                    label: "No estimated wait"

                };

            }

            if (minutes <= 10) {

                return {

                    className: "wait-short",

                    progressClass: "bg-success",

                    label: "Short wait"

                };

            }

            if (minutes <= 25) {

                return {

                    className: "wait-medium",

                    progressClass: "bg-warning",

                    label: "Moderate wait"

                };

            }

            return {

                className: "wait-long",

                progressClass: "bg-danger",

                label: "Long wait"

            };

        }

        /* ==========================================
           SYNCHRONIZED OFFICE WAIT TIMES
        ========================================== */

        function synchronizeWaitTimes() {

            // main.js manages all simulation activity.
            // This page only reads the shared estimates.

            const sharedOffices = getSharedOfficeWaitTimes();

            const sharedWaits = new Map(

                sharedOffices.map(office => [

                    office.id,

                    office.waitTime

                ])

            );

            offices.forEach(office => {

                const wait = sharedWaits.get(office.id);

                if (Number.isFinite(wait)) {

                    office.waitTime = Math.max(

                        0,

                        Math.min(90, Math.round(wait))

                    );

                }

            });

            lastWaitUpdate = dvsWaitState.updatedAt;

        }

        /* ==========================================
           LAST UPDATED TIMESTAMP
        ========================================== */

        function formatWaitTimestamp() {

            return new Date(lastWaitUpdate)

                .toLocaleTimeString("en-US", {

                    hour: "numeric",

                    minute: "2-digit",

                    second: "2-digit",

                    timeZone: "America/Chicago"

                }) + " CT";

        }

        function displayWaitTimestamp() {

            const updated = document.getElementById(

                "wait-time-updated"

            );

            if (!updated) return;

            updated.textContent =

                "Demo estimates updated at " +

                formatWaitTimestamp();

        }

        /* ==========================================
           REFRESH FEEDBACK
        ========================================== */

        function displayRefreshFeedback(message) {

            let feedback = document.getElementById(

                "location-wait-feedback"

            );

            if (!feedback) {

                feedback = document.createElement("div");

                feedback.id = "location-wait-feedback";

                feedback.className = "small text-muted mt-2";

                feedback.setAttribute("role", "status");

                feedback.setAttribute("aria-live", "polite");

                const updated = document.getElementById(

                    "wait-time-updated"

                );

                if (updated) {

                    updated.insertAdjacentElement(

                        "afterend",

                        feedback

                    );

                } else {

                    results.insertAdjacentElement(

                        "beforebegin",

                        feedback

                    );

                }

            }

            feedback.hidden = false;

            feedback.textContent = message;

        }

        function clearRefreshFeedback() {

            const feedback = document.getElementById(

                "location-wait-feedback"

            );

            if (feedback) {

                feedback.hidden = true;

                feedback.textContent = "";

            }

        }

        /* ==========================================
           MANUAL AND AUTOMATIC REFRESH
        ========================================== */

        function refreshWaitTimes(manual = false) {

            let refreshResult = null;

            if (manual) {

                // Use the shared simulation and cooldown.
                // No independent queue simulation runs here.

                refreshResult = refreshSharedWaitTimes();

            }

            synchronizeWaitTimes();

            displayWaitTimestamp();

            renderOffices();

            if (manual && refreshResult) {

                if (refreshResult.updated) {

                    displayRefreshFeedback(

                        "Simulated office wait times updated."

                    );

                } else {

                    displayRefreshFeedback(

                        `Estimates are current. Try refreshing again in ${refreshResult.remainingSeconds} seconds.`

                    );

                }

            } else {

                clearRefreshFeedback();

            }

        }

        document.getElementById("refresh-wait-times")

            ?.addEventListener("click", function () {

                refreshWaitTimes(true);

            });

        function canRefreshAutomatically() {

            const modal = document.getElementById(

                "office-details-modal"

            );

            return !document.hidden &&

                !results.contains(document.activeElement) &&

                !modal?.classList.contains("show");

        }

        // Update office estimates every minute.

        window.setInterval(function () {

            if (canRefreshAutomatically()) {

                refreshWaitTimes();

            }

        }, WAIT_UPDATE_INTERVAL);

        // Synchronize when returning to the browser tab.

        document.addEventListener(

            "visibilitychange",

            function () {

                if (canRefreshAutomatically()) {

                    refreshWaitTimes();

                }

            }

        );

        // Synchronize after browser back/forward navigation.

        window.addEventListener("pageshow", function (event) {

            if (event.persisted && canRefreshAutomatically()) {

                refreshWaitTimes();

            }

        });

        // Synchronize with other pages and browser tabs.

        window.addEventListener("storage", function (event) {

            if (

                (

                    event.key === WAIT_STORAGE_KEY ||

                    event.key === null

                ) &&

                canRefreshAutomatically()

            ) {

                refreshWaitTimes();

            }

        });

        /* ==========================================
           SELECTED SERVICE NOTICE
        ========================================== */

        function updateServiceNotice() {

            if (!serviceNotice) return;

            const selected = services.find(service =>

                service.id === serviceFilter.value

            );

            if (!selected) {

                serviceNotice.hidden = true;

                serviceNotice.textContent = "";

                return;

            }

            serviceNotice.hidden = false;

            serviceNotice.innerHTML = `

                <i class="bi bi-check-circle me-2"
                   aria-hidden="true"></i>

                Showing offices that provide:

                <strong>${escapeText(selected.title)}</strong>

            `;

        }

        /* ==========================================
           OFFICE DETAILS MODAL
        ========================================== */

        results.addEventListener("click", function (event) {

            const button = event.target.closest(

                "[data-office-details]"

            );

            if (!button) return;

            synchronizeWaitTimes();

            const office = offices.find(item =>

                String(item.id) === button.dataset.officeDetails

            );

            if (office) {

                showOfficeDetails(office);

            }

        });

        function showOfficeDetails(office) {

            const modalElement = document.getElementById(

                "office-details-modal"

            );

            const modalTitle = document.getElementById(

                "office-modal-title"

            );

            const modalBody = document.getElementById(

                "office-modal-body"

            );

            const appointmentButton = document.getElementById(

                "office-modal-appointment"

            );

            if (!modalElement || !modalTitle || !modalBody) {

                return;

            }

            const officeServices = getOfficeServices(office);

            const wait = getWaitStatus(office.waitTime);

            const officialURL = safeURL(

                office.officialUrl || office.source

            );

            const appointmentURL = getAppointmentURL(office);

            const liveWaitURL = safeURL(office.liveWaitUrl);

            modalTitle.textContent = office.name;

            modalBody.innerHTML = `

                <span class="status-badge status-hybrid mb-3">

                    ${escapeText(office.officeType || "DVS office")}

                </span>

                <h3 class="h5">Office address</h3>

                <p>

                    ${escapeText(office.address || "")}

                    <br>

                    ${escapeText(office.city)}, MN

                    ${escapeText(office.zip)}

                </p>

                <a
                    href="${escapeText(getDirectionsURL(office))}"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="btn btn-outline-primary mb-4">

                    <i class="bi bi-sign-turn-right me-2"
                       aria-hidden="true"></i>

                    Get directions

                </a>

                <h3 class="h5">Contact information</h3>

                <p>

                    Phone:

                    ${escapeText(

                        office.phone ||

                        "Consult official office information."

                    )}

                </p>

                ${office.email ? `

                    <p>Email: ${escapeText(office.email)}</p>

                ` : ""}

                <hr>

                <h3 class="h5">Published office hours</h3>

                <p>${formatHours(office.hours)}</p>

                <p class="small text-muted">

                    Hours may change during holidays or closures.

                    Verify before visiting.

                </p>

                <hr>

                <h3 class="h5">Simulated estimated wait time</h3>

                <div class="content-panel mb-3">

                    <div class="wait-time ${wait.className}">

                        <strong class="fs-3">

                            ${office.waitTime} minutes

                        </strong>

                    </div>

                    <p class="mb-2">

                        ${escapeText(wait.label)}

                        — simulated estimate

                    </p>

                    <div class="progress mb-3"
                         role="progressbar"
                         aria-label="Simulated wait time"
                         aria-valuemin="0"
                         aria-valuemax="90"
                         aria-valuenow="${office.waitTime}"
                         aria-valuetext="${office.waitTime} minutes">

                        <div
                            class="progress-bar ${wait.progressClass}"
                            style="width: ${office.waitTime / 90 * 100}%">

                        </div>

                    </div>

                    <p class="small text-muted mb-2">

                        Last simulation update:

                        ${escapeText(formatWaitTimestamp())}

                    </p>

                    <p class="small text-muted mb-0">

                        Estimates reflect hypothetical customer

                        arrivals and processing activity.

                        They do not represent actual office queues

                        or confirm that an office is open.

                    </p>

                </div>

                ${liveWaitURL ? `

                    <p>

                        <a
                            href="${escapeText(liveWaitURL)}"
                            target="_blank"
                            rel="noopener noreferrer">

                            Check official office resources

                            <i class="bi bi-box-arrow-up-right ms-1"
                               aria-hidden="true"></i>

                        </a>

                    </p>

                ` : ""}

                <hr>

                <h3 class="h5">Available services</h3>

                <ul class="list-unstyled">

                    ${officeServices.map(service => `

                        <li class="mb-2">

                            <i class="bi bi-check-circle text-success me-2"
                               aria-hidden="true"></i>

                            ${escapeText(service.title)}

                        </li>

                    `).join("")}

                    ${officeServices.length === 0 ? `

                        <li>Confirm services with the office.</li>

                    ` : ""}

                </ul>

                <hr>

                <h3 class="h5">Accessibility and assistance</h3>

                <p>

                    ${formatValue(

                        office.accessibility,

                        "Contact this office to confirm available accommodations."

                    )}

                </p>

                ${office.notes ? `

                    <div class="info-box">

                        <strong>Additional information</strong>

                        <p class="mb-0 mt-2">

                            ${formatValue(office.notes, "")}

                        </p>

                    </div>

                ` : ""}

                ${officialURL ? `

                    <p>

                        <a
                            href="${escapeText(officialURL)}"
                            target="_blank"
                            rel="noopener noreferrer">

                            Official office information

                            <i class="bi bi-box-arrow-up-right ms-1"
                               aria-hidden="true"></i>

                        </a>

                    </p>

                ` : ""}

                <div class="simulation-note">

                    Office information is based on the prototype's

                    published-source dataset. Wait times and

                    appointments are simulated.

                </div>

            `;

            if (appointmentButton) {

                appointmentButton.hidden = !appointmentURL;

                if (appointmentURL) {

                    appointmentButton.href = appointmentURL;

                } else {

                    appointmentButton.removeAttribute("href");

                }

            }

            if (typeof bootstrap !== "undefined") {

                bootstrap.Modal

                    .getOrCreateInstance(modalElement)

                    .show();

            }

        }

        /* ==========================================
           APPOINTMENT INTEGRATION
        ========================================== */

        function getAppointmentURL(office) {

            const selectedService = serviceFilter.value;

            const eligibleServices = getOfficeServices(office)

                .filter(service => service.appointment === true);

            if (eligibleServices.length === 0) {

                return "";

            }

            const params = new URLSearchParams();

            params.set("office", office.id);

            if (selectedService) {

                const eligible = eligibleServices.some(service =>

                    service.id === selectedService

                );

                if (!eligible) {

                    return "";

                }

                params.set("service", selectedService);

            }

            return `appointments.html?${params.toString()}`;

        }

        function getOfficeServices(office) {

            return services.filter(service =>

                supportsService(office, service.id)

            );

        }

        /* ==========================================
           GOOGLE MAPS DIRECTIONS
        ========================================== */

        function getDirectionsURL(office) {

            const destination = [

                office.name,

                office.address,

                office.city,

                "MN",

                office.zip

            ].filter(Boolean).join(", ");

            return "https://www.google.com/maps/dir/?api=1&destination=" +

                encodeURIComponent(destination);

        }

        /* ==========================================
           PRESERVE SEARCH FILTERS
        ========================================== */

        function restoreFilters() {

            const params = new URLSearchParams(

                window.location.search

            );

            search.value =

                params.get("location") ||

                params.get("zip") ||

                params.get("city") ||

                params.get("q") ||

                "";

            const service = params.get("service");

            if (services.some(item => item.id === service)) {

                serviceFilter.value = service;

            }

            const officeType = params.get("office-type");

            if (officeTypes.includes(officeType)) {

                typeFilter.value = officeType;

            }

            const sort = params.get("sort");

            if (["wait", "name", "city"].includes(sort)) {

                sortFilter.value = sort;

            }

        }

        function updateURL() {

            try {

                const url = new URL(window.location.href);

                url.search = "";

                if (search.value.trim()) {

                    url.searchParams.set(

                        "location",

                        search.value.trim()

                    );

                }

                if (serviceFilter.value) {

                    url.searchParams.set(

                        "service",

                        serviceFilter.value

                    );

                }

                if (typeFilter.value) {

                    url.searchParams.set(

                        "office-type",

                        typeFilter.value

                    );

                }

                url.searchParams.set(

                    "sort",

                    sortFilter.value

                );

                window.history.replaceState({}, "", url);

            } catch (error) {

                console.warn(

                    "Unable to update search URL.",

                    error

                );

            }

        }

    }

    /* ==============================================
       DISPLAY HELPERS
    ============================================== */

    function formatHours(hours) {

        return formatValue(

            hours,

            "Check official office information for current hours."

        );

    }

    function formatValue(value, fallback) {

        if (!value) {

            return escapeText(fallback);

        }

        if (Array.isArray(value)) {

            return value.map(item =>

                escapeText(item)

            ).join("<br>");

        }

        if (typeof value === "object") {

            return Object.entries(value).map(([key, item]) =>

                `${escapeText(key)}: ${escapeText(item)}`

            ).join("<br>");

        }

        return escapeText(value);

    }

    function safeURL(value) {

        if (!value) return "";

        try {

            const url = new URL(value);

            return url.protocol === "https:"

                ? url.href

                : "";

        } catch (error) {

            return "";

        }

    }

    function escapeText(value) {

        return String(value ?? "")

            .replace(/&/g, "&amp;")

            .replace(/</g, "&lt;")

            .replace(/>/g, "&gt;")

            .replace(/"/g, "&quot;")

            .replace(/'/g, "&#039;");

    }

})();

/* ---------- End of Office Locator ---------- */
