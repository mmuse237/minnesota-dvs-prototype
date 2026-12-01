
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

        search.placeholder = "e.g. Eagan, Dakota County or 55122";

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

        // Approximate office-area coordinates, not surveyed building locations.
        const officeCoordinates = {
            edina:[44.881,-93.327], brookdale:[45.066,-93.308],
            "government-center":[44.976,-93.266], midtown:[44.950,-93.262],
            "north-minneapolis":[44.991,-93.292], ridgedale:[44.969,-93.433],
            "maple-grove":[45.124,-93.480], richfield:[44.881,-93.267],
            blaine:[45.169,-93.233], "coon-rapids":[45.150,-93.277],
            "columbia-heights":[45.040,-93.247], "ham-lake":[45.287,-93.235],
            ramsey:[45.233,-93.453], "anoka-exam":[45.207,-93.407]
        };
        const zipCache = new Map();
        let activeZip = "";
        let distances = new Map();
        function milesBetween(a,b) {
            const rad = n => n * Math.PI / 180;
            const h = Math.sin(rad(b[0]-a[0])/2)**2 +
                Math.cos(rad(a[0]))*Math.cos(rad(b[0]))*Math.sin(rad(b[1]-a[1])/2)**2;
            return 3958.76 * 2 * Math.asin(Math.sqrt(Math.min(1,h)));
        }
        // Approximate city centers and county reference points for offline metro searches.
        const metro = Object.fromEntries(`minneapolis,44.98,-93.27;saint paul,44.95,-93.09;eagan,44.80,-93.17;bloomington,44.84,-93.30;woodbury,44.92,-92.96;plymouth,45.01,-93.46;eden prairie,44.85,-93.47;roseville,45.01,-93.16;maplewood,44.95,-92.99;shoreview,45.08,-93.14;burnsville,44.77,-93.28;apple valley,44.73,-93.22;lakeville,44.65,-93.24;blaine,45.17,-93.23;fridley,45.09,-93.26;andover,45.23,-93.29;anoka,45.20,-93.39;stillwater,45.06,-92.81;cottage grove,44.83,-92.94;shakopee,44.80,-93.53;savage,44.78,-93.34;prior lake,44.71,-93.42;chaska,44.79,-93.60;chanhassen,44.86,-93.53;victoria,44.86,-93.66;edina,44.89,-93.35;richfield,44.88,-93.28;brooklyn center,45.07,-93.31;brooklyn park,45.09,-93.36;maple grove,45.12,-93.46;minnetonka,44.92,-93.47;coon rapids,45.17,-93.30;columbia heights,45.04,-93.25;ham lake,45.25,-93.21;ramsey,45.26,-93.45;golden valley,44.99,-93.36;hopkins,44.92,-93.40;saint louis park,44.95,-93.35;new hope,45.04,-93.39;crystal,45.03,-93.36;robbinsdale,45.03,-93.34;osseo,45.12,-93.40;rogers,45.19,-93.55;dayton,45.24,-93.51;champlin,45.19,-93.40;mounds view,45.10,-93.21;new brighton,45.07,-93.20;arden hills,45.08,-93.17;little canada,45.03,-93.09;white bear lake,45.08,-93.01;vadnais heights,45.06,-93.07;oakdale,44.96,-92.96;lake elmo,45.00,-92.88;hugo,45.16,-92.99;forest lake,45.28,-92.99;inver grove heights,44.85,-93.04;west saint paul,44.91,-93.08;south saint paul,44.89,-93.03;mendota heights,44.88,-93.14;rosemount,44.74,-93.13;farmington,44.64,-93.14;hastings,44.74,-92.85;jordan,44.67,-93.63;belle plaine,44.62,-93.77;waconia,44.85,-93.79;watertown,44.96,-93.85;excelsior,44.90,-93.57;orono,44.97,-93.59;wayzata,44.97,-93.51;anoka county,45.27,-93.25;carver county,44.82,-93.80;dakota county,44.67,-93.06;hennepin county,45.00,-93.48;ramsey county,45.02,-93.10;scott county,44.65,-93.53;washington county,45.04,-92.89`.split(';').map(row => {const [name,lat,lon]=row.split(',');return [name,[+lat,+lon]];}));
        function normalizePlace(value) {
            return value.toLowerCase().trim().replace(/,?\s+(minnesota|mn)$/i,'').replace(/\bst\.?\s+/g,'saint ').replace(/\bctr\b/g,'center').replace(/\s+/g,' ');
        }
        function lookupPlace(query) {
            if (zipCache.has(query)) return;
            const isZip = /^\d{5}$/.test(query);
            if (!isZip && metro[query]) {zipCache.set(query,{status:'ready',coords:metro[query]});return;}
            zipCache.set(query, {status:'loading'});
            const controller = new AbortController();
            const timeout = setTimeout(() => controller.abort(), 8000);
            const url = isZip ? 'https://api.zippopotam.us/us/'+query : 'https://geocode-api.arcgis.com/arcgis/rest/services/World/GeocodeServer/findAddressCandidates?'+new URLSearchParams({SingleLine:query+', Minnesota, USA',category:'City,County',outFields:'Region,Addr_type',maxLocations:'5',f:'json',countryCode:'USA'});
            fetch(url,{signal:controller.signal}).then(async response => {
                if(response.status===404) return {status:'invalid'};
                if(!response.ok) throw Error('Lookup unavailable');
                const data=await response.json();
                if(data.error) throw Error('Lookup unavailable');
                const place=isZip ? data.places?.find(p=>p['state abbreviation']==='MN') : data.candidates?.find(p=>['Minnesota','MN'].includes(p.attributes?.Region) && ['Locality','Subregion'].includes(p.attributes?.Addr_type) && p.score>=90);
                if(!place) return {status:'invalid'};
                const coords=isZip?[Number(place.latitude),Number(place.longitude)]:[place.location.y,place.location.x];
                if(!coords.every(Number.isFinite)) throw Error('Invalid coordinates');
                return {status:'ready',coords};
            }).catch(()=>({status:'error'})).then(result=>{
                clearTimeout(timeout);zipCache.set(query,result);
                if(normalizePlace(search.value)===query) renderOffices();
            });
        }
        restoreFilters();

        renderOffices();

        displayWaitTimestamp();

        /* ==========================================
           SEARCH AND FILTER EVENTS
        ========================================== */

        form.addEventListener("submit", function (event) {

            event.preventDefault();

            const query = normalizePlace(search.value);
            if (zipCache.get(query)?.status === 'error') zipCache.delete(query);
            activeZip = "";
            if(query) sortFilter.value = 'distance';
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

            const query = normalizePlace(search.value);
            const exactOffice = offices.some(o => normalizePlace(o.name).includes(query) && query && !metro[query]);
            const geographic = !!query && (!exactOffice || /^\d{5}$/.test(query));
            if (geographic && activeZip !== query) {
                activeZip = query;
                if (!new URLSearchParams(location.search).has('sort')) sortFilter.value = 'distance';
            } else if (!geographic) {
                activeZip = '';
                if(sortFilter.value==='distance') sortFilter.value='wait';
            }
            sortFilter.querySelector('[value="distance"]').disabled = !geographic;
            if(geographic) lookupPlace(query);
            const lookup = geographic ? zipCache.get(query) : null;
            distances = new Map();
            if (lookup?.status === "ready") {
                for (const office of offices) {
                    if (officeCoordinates[office.id]) distances.set(office.id,milesBetween(lookup.coords,officeCoordinates[office.id]));
                }
            }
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

                return (lookup?.status === "ready" || matchesSearch) &&

                    matchesService &&

                    matchesType;

            });

            switch (sortFilter.value) {

                case "distance":
                    filtered.sort((a,b) => (distances.get(a.id) ?? Infinity) - (distances.get(b.id) ?? Infinity) || a.name.localeCompare(b.name));
                    break;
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

                        (a.waitTime ?? Infinity) - (b.waitTime ?? Infinity) ||

                        a.name.localeCompare(b.name)

                    );

                    break;

            }

            resultsCount.textContent =

                `${filtered.length} matching office${filtered.length === 1 ? "" : "s"} found`;

            if (lookup?.status === "ready") resultsCount.textContent += ` near ${search.value.trim()} (selected offices; approximate straight-line distances)`;
            if (lookup?.status === "loading") resultsCount.textContent = "Looking up location…";
            if (lookup?.status === "invalid") resultsCount.textContent = "Minnesota location not found. Showing exact matches only; try another city, county or ZIP.";
            if (lookup?.status === "error") resultsCount.textContent = "Distance lookup unavailable. Showing exact matches only; search again to retry or enter a nearby metro city.";
            emptyState.hidden = filtered.length !== 0 || lookup?.status === "loading";

            const expanded = new Set(Array.from(results.querySelectorAll("details[data-office-expand][open]"), el => el.dataset.officeExpand));
            results.innerHTML = filtered.map(office =>

                createOfficeCard(office)

            ).join("");

            results.querySelectorAll("details[data-office-expand]").forEach(el => { el.open = expanded.has(el.dataset.officeExpand); });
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

            const wait = office.waitTime == null ? {className: "text-muted", label: "No active wait estimate", progressClass: ""} : getWaitStatus(office.waitTime);

            const officeServices = getOfficeServices(office);

            const officialURL = safeURL(

                office.officialUrl || office.source

            );

            const directionsURL = getDirectionsURL(office);

            const appointmentURL = getAppointmentURL(office);

            return `
                <div class="col-md-6 col-xl-4">
                    <article class="office-card compact-office">
                        <div class="d-flex justify-content-between align-items-start gap-3">
                            <div class="flex-grow-1">
                                <h3 class="h5 mb-1">${escapeText(office.name)}</h3>
                                <p class="small text-muted mb-1">${escapeText(office.city)}, MN ${escapeText(office.zip)}</p>
                                <p class="small mb-1">${escapeText(office.officeType || "DVS office")}</p>
                                ${distances.has(office.id) ? `<p class="small fw-semibold mb-1">${distances.get(office.id).toFixed(1)} mi away (straight-line)</p>` : ""}
                            </div>
                            <div class="text-end flex-shrink-0">
                                <div class="small text-muted">Simulated wait</div>
                                <strong class="wait-time ${wait.className} fs-4">${office.waitTime == null ? escapeText(office.operatingStatus) : `${office.waitTime} min`}</strong>
                                <div class="small">${escapeText(office.operatingStatus)} · ${escapeText(wait.label)}</div>
                            </div>
                        </div>
                        <details class="compact-disclosure my-3" data-office-expand="${escapeText(office.id)}">
                            <summary>Office details</summary>
                            <div class="pt-2 small">
                                <p><strong>Address:</strong> ${escapeText(office.address || "")}, ${escapeText(office.city)}, MN ${escapeText(office.zip)}</p>
                                <p><strong>Published hours:</strong> ${formatHours(office.hours)}</p>
                                ${office.phone ? `<p><strong>Phone:</strong> ${escapeText(office.phone)}</p>` : ""}
                                ${office.email ? `<p><strong>Email:</strong> ${escapeText(office.email)}</p>` : ""}
                                <h4 class="h6">Available services</h4>
                                <ul>${officeServices.map(service => `<li>${escapeText(service.title)}</li>`).join("") || "<li>Confirm services with the office.</li>"}</ul>
                                <p><strong>Accessibility:</strong> ${formatValue(office.accessibility, "Contact this office to confirm available accommodations.")}</p>
                                ${office.notes ? `<p>${formatValue(office.notes, "")}</p>` : ""}
                                <p class="text-muted">Status follows published weekly hours (Central Time); confirm holiday or unexpected closures with the office.</p>
                                ${officialURL ? `<a href="${escapeText(officialURL)}" target="_blank" rel="noopener noreferrer">Official office information (opens in a new tab)</a>` : ""}
                                ${safeURL(office.liveWaitUrl) ? `<p class="mt-2 mb-0"><a href="${escapeText(safeURL(office.liveWaitUrl))}" target="_blank" rel="noopener noreferrer">Official office resources (opens in a new tab)</a></p>` : ""}
                            </div>
                        </details>
                        <div class="d-flex flex-wrap gap-2">
                            ${appointmentURL ? `<a href="${escapeText(appointmentURL)}" class="btn btn-primary btn-sm flex-grow-1">Schedule demo appointment</a>` : ""}
                            <a href="${escapeText(directionsURL)}" class="btn btn-outline-primary btn-sm" target="_blank" rel="noopener noreferrer">Directions<span class="visually-hidden"> (opens in a new tab)</span></a>
                        </div>
                    </article>
                </div>`;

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

            const sharedWaits = new Map(sharedOffices.map(office => [office.id, office]));
            offices.forEach(office => {
                const current = sharedWaits.get(office.id);
                if (current) {
                    office.waitTime = current.waitTime;
                    office.operatingStatus = current.operatingStatus;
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

            const wait = office.waitTime == null ? {className: "text-muted", label: "No active wait estimate", progressClass: ""} : getWaitStatus(office.waitTime);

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

                            ${office.waitTime == null ? escapeText(office.operatingStatus) : `${office.waitTime} minutes`}

                        </strong>

                    </div>

                    <p class="mb-2">

                        ${escapeText(wait.label)}

                        — simulated estimate · ${escapeText(office.operatingStatus)}

                    </p>

                    ${office.waitTime == null ? "" : `<div class="progress mb-3"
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

                    `}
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

            if (["wait", "name", "city", "distance"].includes(sort)) {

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
