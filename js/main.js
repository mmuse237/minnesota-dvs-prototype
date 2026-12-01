
/* ==================================================
   MN DVS - High-Fidelity Prototype
   ICS 377 - Interaction Design with User Experience
   Shared Website Functionality
================================================== */

"use strict";

/* ---------- 1. Website Navigation ---------- */

const DVS_NAVIGATION = [
    { title: "Home", url: "index.html" },
    { title: "Licenses & IDs", url: "licenses.html" },
    { title: "Vehicles", url: "vehicles.html" },
    { title: "Locations", url: "locations.html" },
    { title: "Appointments", url: "appointments.html" },
    { title: "Resources", url: "resources.html" },
    { title: "Online Services", url: "online-services.html" }
];

/* ---------- 2. Security and Formatting Helpers ---------- */

function escapeHTML(value) {
    return String(value ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}

function getCurrentPage() {
    return window.location.pathname.split("/").pop()
        || "index.html";
}

function getQueryParameter(name) {
    return new URLSearchParams(
        window.location.search
    ).get(name);
}

function formatDate(dateString) {

    if (!dateString) {
        return "Not selected";
    }

    const date = new Date(dateString + "T12:00:00");

    if (Number.isNaN(date.getTime())) {
        return "Invalid date";
    }

    return date.toLocaleDateString("en-US", {
        weekday: "long",
        month: "long",
        day: "numeric",
        year: "numeric"
    });
}

function getTodayDate() {

    const today = new Date();

    const year = today.getFullYear();

    const month = String(
        today.getMonth() + 1
    ).padStart(2, "0");

    const day = String(
        today.getDate()
    ).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

/* ---------- 3. Shared Website Header ---------- */

function renderHeader() {

    const header = document.getElementById("site-header");

    if (!header) return;

    const currentPage = getCurrentPage();

    const appointmentPages = [
        "appointments.html",
        "confirmation.html",
        "manage-appointments.html"
    ];

    const accountPages = [
        "login.html",
        "register.html",
        "dashboard.html"
    ];

    const user = window.DVSAuth?.getCurrentUser() || null;

    const accountActive = accountPages.includes(currentPage);

    const navigationHTML = DVS_NAVIGATION.map(item => {

        const isActive =
            currentPage === item.url ||
            (
                item.url === "appointments.html" &&
                appointmentPages.includes(currentPage)
            );

        return `
            <li class="nav-item">

                <a class="nav-link ${isActive ? "active" : ""}"
                   href="${item.url}"
                   ${isActive ? 'aria-current="page"' : ""}>

                    ${escapeHTML(item.title)}

                </a>

            </li>
        `;

    }).join("");

    header.innerHTML = `

        <a class="skip-link" href="#main-content">
            Skip to main content
        </a>

        <div class="prototype-banner">

            <i class="bi bi-info-circle me-1"
               aria-hidden="true"></i>

            Unofficial academic prototype |
            Metropolitan State University

            <span class="d-none d-md-inline">
                — Not an official government website
            </span>

        </div>

        <header class="site-header">

            <nav class="navbar navbar-expand-xl navbar-dark"
                 aria-label="Main navigation">

                <div class="container">

                    <a class="navbar-brand"
                       href="index.html"
                       aria-label="MN DVS prototype homepage">

                        <span class="brand-logo"
                              aria-hidden="true">
                            MN
                        </span>

                        <span>

                            <span class="brand-title">
                                DVS
                            </span>

                            <span class="brand-subtitle">
                                Driver and Vehicle Services
                            </span>

                        </span>

                    </a>

                    <button
                        class="navbar-toggler"
                        type="button"
                        data-bs-toggle="collapse"
                        data-bs-target="#mainNavigation"
                        aria-controls="mainNavigation"
                        aria-expanded="false"
                        aria-label="Toggle navigation menu">

                        <span class="navbar-toggler-icon"></span>

                    </button>

                    <div class="collapse navbar-collapse"
                         id="mainNavigation">

                        <ul class="navbar-nav ms-auto
                                   align-items-xl-center">

                            ${navigationHTML}

                            <li class="nav-item ms-xl-3 mt-3 mt-xl-0">

                                <a class="btn btn-light fw-semibold
                                          ${accountActive ? "active" : ""}"

                                   href="${user ? "dashboard.html" : "login.html"}"

                                   data-account-link

                                   ${accountActive ? 'aria-current="page"' : ""}>

                                    <i class="bi bi-person-circle me-1"
                                       aria-hidden="true"></i>

                                    <span data-account-label>
                                        ${user ? "My Account" : "Sign in"}
                                    </span>

                                </a>

                            </li>

                        </ul>

                    </div>

                </div>

            </nav>

        </header>
    `;
}

/* ---------- 4. Shared Website Footer ---------- */

function renderFooter() {

    const footer = document.getElementById("site-footer");

    if (!footer) return;

    const user = window.DVSAuth?.getCurrentUser() || null;

    footer.innerHTML = `

        <footer class="site-footer">

            <div class="container">

                <div class="row g-4">

                    <div class="col-lg-4 col-md-6">

                        <h3 class="h5">Minnesota DVS</h3>

                        <p>
                            A redesigned service planning
                            experience that helps Minnesota
                            residents prepare for DVS visits,
                            compare office locations and
                            explore appointment options.
                        </p>

                        <p class="small">
                            An unofficial academic project
                            developed for ICS 377 at
                            Metropolitan State University.
                        </p>

                    </div>

                    <div class="col-lg-2 col-md-6">

                        <h3 class="h5">Services</h3>

                        <ul>

                            <li>
                                <a href="licenses.html">
                                    Licenses & IDs
                                </a>
                            </li>

                            <li>
                                <a href="vehicles.html">
                                    Vehicle Services
                                </a>
                            </li>

                            <li>
                                <a href="locations.html">
                                    Find an Office
                                </a>
                            </li>

                            <li>
                                <a href="resources.html">
                                    Resources
                                </a>
                            </li>

                            <li>
                                <a href="online-services.html">
                                    Online Services
                                </a>
                            </li>

                            <li>
                                <a href="${user ? "dashboard.html" : "login.html"}"
                                   data-account-link>

                                    <span data-account-label>
                                        ${user ? "My Account" : "Sign in"}
                                    </span>

                                </a>
                            </li>

                        </ul>

                    </div>

                    <div class="col-lg-3 col-md-6">

                        <h3 class="h5">Plan Your Visit</h3>

                        <ul>

                            <li>
                                <a href="appointments.html">
                                    Schedule Demo Appointment
                                </a>
                            </li>

                            <li>
                                <a href="manage-appointments.html">
                                    Manage Demo Appointments
                                </a>
                            </li>

                            <li>
                                <a href="resources.html#checklists">
                                    Document Checklists
                                </a>
                            </li>

                            <li>
                                <a href="resources.html#faq">
                                    Frequently Asked Questions
                                </a>
                            </li>

                        </ul>

                    </div>

                    <div class="col-lg-3 col-md-6">

                        <h3 class="h5">Official Resources</h3>

                        <ul>

                            <li>

                                <a href="${escapeHTML(DVS_SOURCES.state)}"
                                   target="_blank"
                                   rel="noopener noreferrer">

                                    Official Minnesota DVS

                                    <i class="bi bi-box-arrow-up-right ms-1"
                                       aria-hidden="true"></i>

                                    <span class="visually-hidden">
                                        (opens in a new tab)
                                    </span>

                                </a>

                            </li>

                            <li>

                                <a href="${escapeHTML(DVS_SOURCES.online)}"
                                   target="_blank"
                                   rel="noopener noreferrer">

                                    Official Online Services

                                    <i class="bi bi-box-arrow-up-right ms-1"
                                       aria-hidden="true"></i>

                                    <span class="visually-hidden">
                                        (opens in a new tab)
                                    </span>

                                </a>

                            </li>

                            <li>

                                <a href="${escapeHTML(DVS_SOURCES.hennepin)}"
                                   target="_blank"
                                   rel="noopener noreferrer">

                                    Hennepin Service Centers

                                    <span class="visually-hidden">
                                        (opens in a new tab)
                                    </span>

                                </a>

                            </li>

                            <li>

                                <a href="${escapeHTML(DVS_SOURCES.anoka)}"
                                   target="_blank"
                                   rel="noopener noreferrer">

                                    Anoka License Centers

                                    <span class="visually-hidden">
                                        (opens in a new tab)
                                    </span>

                                </a>

                            </li>

                        </ul>

                    </div>

                </div>

                <div class="footer-bottom">

                    <div class="row g-3">

                        <div class="col-lg-8">

                            <p class="mb-1">
                                Metropolitan State University |
                                ICS 377 | Fall 2026
                            </p>

                            <p class="mb-0">
                                Office and service information
                                is based on published government
                                sources. Wait times, appointments
                                and online transactions are simulated.
                                No government transactions are processed.
                            </p>

                            <p class="small mt-2 mb-0">

                                Interface developed using

                                <a href="https://getbootstrap.com/"
                                   target="_blank"
                                   rel="noopener noreferrer">
                                    Bootstrap
                                </a>

                                and

                                <a href="https://icons.getbootstrap.com/"
                                   target="_blank"
                                   rel="noopener noreferrer">
                                    Bootstrap Icons
                                </a>.

                            </p>

                        </div>

                        <div class="col-lg-4 text-lg-end">

                            <a href="#main-content">

                                Back to top

                                <i class="bi bi-arrow-up"
                                   aria-hidden="true"></i>

                            </a>

                        </div>

                    </div>

                </div>

            </div>

        </footer>
    `;
}

/* ---------- 5. Service Availability Indicators ---------- */

function renderServiceBadge(service) {

    const type = SERVICE_TYPES[service.type];

    if (!type) return "";

    const icons = {
        online: "bi-globe",
        inPerson: "bi-building",
        hybrid: "bi-laptop",
        multiple: "bi-arrow-left-right"
    };

    const icon = icons[service.type] || "bi-info-circle";

    return `

        <span class="status-badge ${escapeHTML(type.className)}">

            <i class="bi ${icon}"
               aria-hidden="true"></i>

            ${escapeHTML(type.label)}

        </span>
    `;
}

/* ---------- 6. Reusable Service Cards ---------- */

function renderServiceCard(service) {

    const page = service.category === "licenses"
        ? "licenses.html"
        : "vehicles.html";

    const serviceUrl =
        `${page}?service=${encodeURIComponent(service.id)}`;

    return `

        <article class="service-card">

            <div class="service-icon"
                 aria-hidden="true">

                <i class="bi ${escapeHTML(service.icon)}"></i>

            </div>

            <h3>
                ${escapeHTML(service.shortTitle || service.title)}
            </h3>

            ${renderServiceBadge(service)}

            <p>
                ${escapeHTML(service.description)}
            </p>

            <a class="service-link"
               href="${serviceUrl}"
               aria-label="View ${escapeHTML(service.title)} requirements">

                View requirements

                <i class="bi bi-arrow-right"
                   aria-hidden="true"></i>

            </a>

        </article>
    `;
}

/* ---------- 7. Popular Homepage Services ---------- */

function renderPopularServices() {

    const container = document.getElementById("popular-services");

    if (!container) return;

    const services = getPopularServices();

    container.innerHTML = services.map(service => `

        <div class="col-lg-3 col-md-6">

            ${renderServiceCard(service)}

        </div>

    `).join("");
}

/* ---------- 8. Homepage Service Search ---------- */

function initializeServiceSearch() {

    const form = document.getElementById("service-search-form");

    const input = document.getElementById("service-search-input");

    const results = document.getElementById("service-search-results");

    if (!form || !input || !results) return;

    form.addEventListener("submit", event => {

        event.preventDefault();

        const query = input.value.trim();

        if (!query) {

            results.hidden = false;

            results.innerHTML = `

                <div class="warning-box">

                    Enter a service to begin your search.

                </div>
            `;

            input.focus();

            return;
        }

        const matchingServices = searchServices(query);

        results.hidden = false;

        if (matchingServices.length === 0) {

            results.innerHTML = `

                <div class="content-panel">

                    <h2 class="h5">
                        No matching services found
                    </h2>

                    <p>
                        No results were found for
                        "${escapeHTML(query)}".
                    </p>

                    <p>
                        Try searching for REAL ID,
                        license renewal, vehicle tabs
                        or title transfer.
                    </p>

                    <div class="d-flex flex-wrap gap-2">

                        <a href="licenses.html"
                           class="btn btn-outline-primary">

                            Browse license services

                        </a>

                        <a href="vehicles.html"
                           class="btn btn-outline-primary">

                            Browse vehicle services

                        </a>

                    </div>

                    <a href="${escapeHTML(DVS_SOURCES.state)}"
                       target="_blank"
                       rel="noopener noreferrer"
                       class="small d-inline-block mt-3">

                        Explore additional official DVS services
                        (opens in a new tab)

                    </a>

                </div>
            `;

        } else {

            results.innerHTML = `

                <div class="section-heading">

                    <h2 class="h4">Search results</h2>

                    <p>
                        ${matchingServices.length}
                        matching service(s) found for
                        "${escapeHTML(query)}".
                    </p>

                </div>

                <div class="row g-3">

                    ${matchingServices.map(service => `

                        <div class="col-lg-4 col-md-6">

                            ${renderServiceCard(service)}

                        </div>

                    `).join("")}

                </div>

                <button
                    class="btn btn-outline-primary mt-3"
                    type="button"
                    id="clear-service-search">

                    Clear search

                </button>
            `;

            document.getElementById("clear-service-search")
                .addEventListener("click", () => {

                    input.value = "";

                    results.innerHTML = "";

                    results.hidden = true;

                    input.focus();

                });
        }

        results.focus();

    });
}

/* ---------- 9. Homepage Office Search ---------- */

function initializeOfficeSearch() {

    const form = document.getElementById("office-search-form");

    const input = document.getElementById("office-search-input");

    const error = document.getElementById("office-search-error");

    if (!form || !input) return;

    input.placeholder = "e.g. Eagan or 55122";

    form.addEventListener("submit", event => {

        event.preventDefault();

        const query = input.value.trim();

        if (error) {
            error.textContent = "";
        }

        input.removeAttribute("aria-invalid");

        if (!query) {

            if (error) {
                error.textContent = "Enter a city, county or ZIP code.";
            }

            input.setAttribute("aria-invalid", "true");

            input.focus();

            return;
        }

        if (/^\d+$/.test(query) && !isValidZipCode(query)) {

            if (error) {
                error.textContent =
                    "Enter a valid five-digit ZIP code.";
            }

            input.setAttribute("aria-invalid", "true");

            input.focus();

            return;
        }

        window.location.href =
            "locations.html?location=" +
            encodeURIComponent(query);

    });

    input.addEventListener("input", () => {

        input.removeAttribute("aria-invalid");

        if (error) {
            error.textContent = "";
        }

    });
}


/* ==================================================
   10. SYNCHRONIZED WAIT-TIME SIMULATION
   Dynamic Office Demand and Queue Management
================================================== */

const DVS_WAIT_STORAGE_KEY = "dvs-wait-times-v2";

const DVS_WAIT_UPDATE_INTERVAL = 60000;

const DVS_WAIT_REFRESH_COOLDOWN = 30000;

const DVS_WAIT_SIMULATION_VERSION = 3;

let dvsWaitState = null;

/* ---------- Simulation Utilities ---------- */

function randomWaitInteger(min, max) {

    return Math.floor(
        Math.random() * (max - min + 1)
    ) + min;

}

function clampWaitTime(value) {

    return Math.max(
        0,
        Math.min(90, Math.round(value))
    );

}

/* ---------- Minnesota Time ---------- */

function getMinnesotaWaitHour(timestamp = Date.now()) {

    return Number(

        new Intl.DateTimeFormat("en-US", {

            timeZone: "America/Chicago",

            hour: "2-digit",

            hourCycle: "h23"

        }).format(new Date(timestamp))

    );

}

/* ---------- Time-of-Day Demand ---------- */

function getWaitDemandMultiplier(timestamp = Date.now()) {

    const hour = getMinnesotaWaitHour(timestamp);

    // Morning rush.

    if (hour >= 8 && hour < 10) {

        return 1.35;

    }

    // Late morning activity.

    if (hour >= 10 && hour < 11) {

        return 1.15;

    }

    // Lunchtime rush.

    if (hour >= 11 && hour < 14) {

        return 1.45;

    }

    // Afternoon activity.

    if (hour >= 14 && hour < 16) {

        return 1.05;

    }

    // Lower late-afternoon demand.

    if (hour >= 16 && hour < 18) {

        return 0.85;

    }

    // Demonstration demand outside normal hours.
    // These remain hypothetical queue estimates,
    // not indicators that an office is open.

    return 0.75;

}

/* ---------- Independent Office Demand ---------- */

function createOfficeDemand() {

    const chance = Math.random();

    let demand;

    if (chance < 0.30) {

        // Quiet office.

        demand = randomWaitInteger(5, 15);

    } else if (chance < 0.75) {

        // Moderate activity.

        demand = randomWaitInteger(16, 30);

    } else {

        // Busy office.

        demand = randomWaitInteger(31, 55);

    }

    return {

        target: demand,

        remainingMinutes: randomWaitInteger(3, 9)

    };

}

/* ---------- Create Initial Wait Times ---------- */

function createInitialWaitState() {

    const offices = {};

    const demand = {};

    const now = Date.now();

    const multiplier = getWaitDemandMultiplier(now);

    DVS_OFFICES.forEach(office => {

        const profile = createOfficeDemand();

        demand[office.id] = profile;

        offices[office.id] = clampWaitTime(

            profile.target * multiplier +

            randomWaitInteger(-5, 5)

        );

    });

    return {

        version: DVS_WAIT_SIMULATION_VERSION,

        updatedAt: now,

        lastManualRefresh: 0,

        offices: offices,

        demand: demand

    };

}

/* ---------- Read Shared Wait Times ---------- */

function readSharedWaitState() {

    try {

        const saved = JSON.parse(

            localStorage.getItem(DVS_WAIT_STORAGE_KEY)

        );

        if (

            !saved ||

            saved.version !== DVS_WAIT_SIMULATION_VERSION ||

            !saved.offices ||

            typeof saved.offices !== "object" ||

            !saved.demand ||

            typeof saved.demand !== "object" ||

            !Number.isFinite(saved.updatedAt)

        ) {

            return null;

        }

        const now = Date.now();

        const state = {

            version: DVS_WAIT_SIMULATION_VERSION,

            updatedAt: Math.min(saved.updatedAt, now),

            lastManualRefresh:

                Number.isFinite(saved.lastManualRefresh)

                    ? Math.min(saved.lastManualRefresh, now)

                    : 0,

            offices: {},

            demand: {}

        };

        DVS_OFFICES.forEach(office => {

            const previousWait = saved.offices[office.id];

            const previousDemand = saved.demand[office.id];

            const validDemand =

                previousDemand &&

                Number.isFinite(previousDemand.target) &&

                Number.isFinite(previousDemand.remainingMinutes);

            const profile = validDemand

                ? {

                    target: Math.max(

                        5,

                        Math.min(55, previousDemand.target)

                    ),

                    remainingMinutes: Math.max(

                        1,

                        Math.min(

                            9,

                            Math.round(previousDemand.remainingMinutes)

                        )

                    )

                }

                : createOfficeDemand();

            state.demand[office.id] = profile;

            state.offices[office.id] =

                Number.isFinite(previousWait)

                    ? clampWaitTime(previousWait)

                    : clampWaitTime(

                        profile.target *

                        getWaitDemandMultiplier(now)

                    );

        });

        return state;

    } catch (error) {

        console.warn(

            "Unable to read shared wait times.",

            error

        );

        return null;

    }

}

/* ---------- Save Shared Wait Times ---------- */

function saveSharedWaitState(state) {

    try {

        localStorage.setItem(

            DVS_WAIT_STORAGE_KEY,

            JSON.stringify(state)

        );

    } catch (error) {

        console.warn(

            "Unable to save shared wait times.",

            error

        );

    }

}

/* ---------- Simulate One Minute of Activity ---------- */

function simulateSharedQueueMinute(

    state,

    timestamp = Date.now()

) {

    const multiplier = getWaitDemandMultiplier(timestamp);

    DVS_OFFICES.forEach(office => {

        const id = office.id;

        let wait = state.offices[id];

        let profile = state.demand[id];

        if (!Number.isFinite(wait)) {

            wait = randomWaitInteger(5, 30);

        }

        if (!profile) {

            profile = createOfficeDemand();

        }

        // Office demand changes independently.

        profile.remainingMinutes--;

        if (profile.remainingMinutes <= 0) {

            profile = createOfficeDemand();

        }

        state.demand[id] = profile;

        // Expected congestion for this office.

        const target = clampWaitTime(

            profile.target * multiplier

        );

        // Existing customers are processed.

        const processed = randomWaitInteger(1, 3);

        wait = Math.max(0, wait - processed);

        // Arrival probability increases during busy periods.

        const arrivalProbability = Math.min(

            0.85,

            0.40 * multiplier +

            profile.target / 150

        );

        if (Math.random() < arrivalProbability) {

            wait += randomWaitInteger(1, 5);

        }

        // Occasionally several customers arrive together.

        if (Math.random() < 0.06 * multiplier) {

            wait += randomWaitInteger(3, 7);

        }

        // Guide the queue toward changing office demand.
        // This prevents every office from gradually
        // becoming permanently quiet.

        const difference = target - wait;

        if (difference > 3) {

            wait += Math.min(

                3,

                Math.ceil(difference / 6)

            );

        } else if (difference < -3) {

            wait -= Math.min(

                3,

                Math.ceil(Math.abs(difference) / 6)

            );

        }

        // Small natural fluctuations.

        wait += randomWaitInteger(-1, 1);

        // Prevent unrealistic sudden changes.

        const previousWait = state.offices[id];

        if (Number.isFinite(previousWait)) {

            wait = Math.max(

                previousWait - 6,

                Math.min(previousWait + 8, wait)

            );

        }

        state.offices[id] = clampWaitTime(wait);

    });

}

/* ---------- Advance Shared Simulation ---------- */

function advanceSharedWaitTimes() {

    const stored = readSharedWaitState();

    if (

        stored &&

        (

            !dvsWaitState ||

            stored.updatedAt >= dvsWaitState.updatedAt

        )

    ) {

        dvsWaitState = stored;

    }

    let shouldSave = false;

    if (!dvsWaitState) {

        dvsWaitState = createInitialWaitState();

        shouldSave = true;

    }

    const now = Date.now();

    const elapsedMinutes = Math.max(

        0,

        Math.floor(

            (now - dvsWaitState.updatedAt) /

            DVS_WAIT_UPDATE_INTERVAL

        )

    );

    // Reinitialize stale conditions after extended inactivity.

    if (elapsedMinutes > 120) {

        dvsWaitState = createInitialWaitState();

        shouldSave = true;

    } else if (elapsedMinutes > 0) {

        const previousUpdate = dvsWaitState.updatedAt;

        for (let i = 1; i <= elapsedMinutes; i++) {

            simulateSharedQueueMinute(

                dvsWaitState,

                previousUpdate +

                i * DVS_WAIT_UPDATE_INTERVAL

            );

        }

        dvsWaitState.updatedAt =

            previousUpdate +

            elapsedMinutes * DVS_WAIT_UPDATE_INTERVAL;

        shouldSave = true;

    }

    if (shouldSave) {

        saveSharedWaitState(dvsWaitState);

    }

    return dvsWaitState;

}

/* ---------- Manual Simulation Refresh ---------- */

function refreshSharedWaitTimes() {

    const state = advanceSharedWaitTimes();

    const now = Date.now();

    const elapsed = now - state.lastManualRefresh;

    if (elapsed < DVS_WAIT_REFRESH_COOLDOWN) {

        return {

            updated: false,

            remainingSeconds: Math.ceil(

                (DVS_WAIT_REFRESH_COOLDOWN - elapsed) / 1000

            )

        };

    }

    // Advance the demonstration by one simulation step.

    simulateSharedQueueMinute(state, now);

    state.updatedAt = now;

    state.lastManualRefresh = now;

    saveSharedWaitState(state);

    return {

        updated: true,

        remainingSeconds: 0

    };

}

/* ---------- Return Current Office Estimates ---------- */

// Published weekly schedule, evaluated in Minnesota time (not live closure data).
function getOfficeOperatingStatus(office, now = new Date()) {
    const parts = Object.fromEntries(new Intl.DateTimeFormat("en-US", {
        timeZone: "America/Chicago", weekday: "short", hour: "2-digit",
        minute: "2-digit", hourCycle: "h23"
    }).formatToParts(now).map(p => [p.type, p.value]));
    const hours = office.hours || "";
    if (parts.weekday === "Sat" || parts.weekday === "Sun") return "Closed";
    const range = hours.includes("Tue:") ? hours.split(";")[parts.weekday === "Tue" ? 1 : 0] : hours;
    const matches = [...range.matchAll(/(\d{1,2}):(\d{2})\s*(AM|PM)/gi)];
    if (matches.length !== 2) return "Hours unknown";
    const minutes = m => (Number(m[1]) % 12 + (m[3].toUpperCase() === "PM" ? 12 : 0)) * 60 + Number(m[2]);
    const current = Number(parts.hour) * 60 + Number(parts.minute);
    return current >= minutes(matches[0]) && current < minutes(matches[1]) ? "Open" : "Closed";
}

function getSharedOfficeWaitTimes() {

    const state = advanceSharedWaitTimes();

    return DVS_OFFICES.map(office => ({

        ...office,

        operatingStatus: getOfficeOperatingStatus(office),
        waitTime: state.offices[office.id]

    }));

}

/* ---------- Homepage Wait-Time Preview ---------- */

function renderOfficePreview() {

    const container = document.getElementById("office-preview");

    if (!container) return;

    // Dynamically select the three shortest waits.
    // No office is permanently assigned to the homepage.

    const offices = getSharedOfficeWaitTimes()

        .filter(office =>

            office.officeType !== "State DVS Exam Station"

        )

        .sort((a, b) =>

            (a.waitTime ?? Infinity) - (b.waitTime ?? Infinity) ||

            a.name.localeCompare(b.name)

        )

        .slice(0, 3);

    const lastUpdated = new Date(

        dvsWaitState.updatedAt

    ).toLocaleTimeString("en-US", {

        hour: "numeric",

        minute: "2-digit",

        second: "2-digit",

        timeZone: "America/Chicago"

    });

    container.innerHTML = `

        <div class="d-flex justify-content-between
                    align-items-center gap-2 mb-3">

            <div>

                <span class="status-badge status-hybrid">

                    <i class="bi bi-clock-history me-1"
                       aria-hidden="true"></i>

                    Simulated estimates

                </span>

            </div>

            <button
                type="button"
                id="refresh-home-waits"
                class="btn btn-sm btn-outline-primary"
                aria-label="Refresh simulated wait times">

                <i class="bi bi-arrow-clockwise"
                   aria-hidden="true"></i>

                Refresh

            </button>

        </div>

        <p class="small text-muted mb-3">

            Up to three offices with the shortest simulated waits, including after-hours demonstrations.

        </p>

        ${offices.map(office => `

            <div class="office-preview">

                <div>

                    <a class="fw-semibold"
                       href="locations.html?location=${encodeURIComponent(office.name)}">

                        ${escapeHTML(office.name)}

                    </a>

                    <div class="small text-muted">

                        ${escapeHTML(office.city)}, MN

                    </div>

                </div>

                <div class="text-end">

                    <div class="fw-bold ${office.waitTime == null ? "text-muted" : getWaitTimeClass(office.waitTime)}">

                        ${office.waitTime == null ? escapeHTML(office.operatingStatus) : `${office.waitTime} min`}

                    </div>

                    <div class="small text-muted">

                        ${escapeHTML(office.operatingStatus)} · ${office.waitTime == null ? "Estimate unavailable" : office.waitTime === 0

                            ? "No estimated wait"

                            : escapeHTML(

                                getWaitTimeLabel(office.waitTime)

                            )

                        }

                    </div>

                </div>

            </div>

        `).join("")}

        <div class="small text-muted mt-3">

            <i class="bi bi-clock me-1"
               aria-hidden="true"></i>

            Last simulation update:

            ${escapeHTML(lastUpdated)} CT

        </div>

        <div
            id="home-wait-feedback"
            class="small text-muted mt-2"
            role="status"
            aria-live="polite"
            hidden>
        </div>

        <div class="simulation-note mt-2">

            <i class="bi bi-info-circle me-1"
               aria-hidden="true"></i>

            Wait times change approximately every minute
            based on simulated customer arrivals,
            processing activity and changing office demand.

            These are hypothetical estimates, not live
            government data. Open/closed status follows published weekly hours in Central Time; verify holidays and closures with the office.

        </div>

        <div class="d-grid mt-3">

            <a href="locations.html"
               class="btn btn-outline-primary">

                Compare all office locations

                <i class="bi bi-arrow-right ms-1"
                   aria-hidden="true"></i>

            </a>

        </div>

        <a href="${escapeHTML(DVS_SOURCES.hennepin)}"
           target="_blank"
           rel="noopener noreferrer"
           class="small d-inline-block mt-3">

            Official Hennepin County service center resources

            <i class="bi bi-box-arrow-up-right ms-1"
               aria-hidden="true"></i>

            <span class="visually-hidden">

                (opens in a new tab)

            </span>

        </a>

    `;

    const refreshButton = document.getElementById(

        "refresh-home-waits"

    );

    if (refreshButton) {

        refreshButton.addEventListener("click", () => {

            const result = refreshSharedWaitTimes();

            renderOfficePreview();

            const feedback = document.getElementById(

                "home-wait-feedback"

            );

            if (feedback) {

                feedback.hidden = false;

                feedback.textContent = result.updated

                    ? "Simulated office wait times updated."

                    : `Estimates are current. Try refreshing again in ${result.remainingSeconds} seconds.`;

            }

            document.getElementById("refresh-home-waits")

                ?.focus();

        });

    }

}

/* ---------- Automatic Homepage Updates ---------- */

function initializeHomepageWaitTimes() {

    const container = document.getElementById("office-preview");

    if (!container) return;

    renderOfficePreview();

    function canUpdatePreview() {

        return !document.hidden &&

            !container.contains(document.activeElement);

    }

    // Automatic queue updates every minute.

    window.setInterval(() => {

        if (canUpdatePreview()) {

            renderOfficePreview();

        }

    }, DVS_WAIT_UPDATE_INTERVAL);

    // Synchronize when returning to the browser tab.

    document.addEventListener("visibilitychange", () => {

        if (canUpdatePreview()) {

            renderOfficePreview();

        }

    });

    // Synchronize after browser back/forward navigation.

    window.addEventListener("pageshow", event => {

        if (event.persisted && canUpdatePreview()) {

            renderOfficePreview();

        }

    });

    // Synchronize with other tabs using the same website.

    window.addEventListener("storage", event => {

        if (

            (

                event.key === DVS_WAIT_STORAGE_KEY ||

                event.key === null

            ) &&

            canUpdatePreview()

        ) {

            renderOfficePreview();

        }

    });

}

/* ---------- End of Wait-Time Simulation ---------- */



/* ---------- 11. Preserve User Selections ---------- */

function selectService(serviceId) {

    const service = getServiceById(serviceId);

    if (!service) return false;

    const previousSelection = getSavedSelection() || {};

    const previousOffice = getOfficeById(
        previousSelection.officeId
    );

    const officeStillValid =
        previousOffice &&
        Array.isArray(previousOffice.services) &&
        previousOffice.services.includes(serviceId);

    return saveSelection({

        serviceId: serviceId,

        officeId: officeStillValid
            ? previousOffice.id
            : null,

        date: null,

        time: null

    });
}

function selectOffice(officeId) {

    const office = getOfficeById(officeId);

    if (!office) return false;

    const selection = getSavedSelection() || {};

    if (
        selection.serviceId &&
        !office.services.includes(selection.serviceId)
    ) {
        return false;
    }

    return saveSelection({

        officeId: officeId,

        date: null,

        time: null

    });
}

function navigateToLocations(serviceId) {

    if (!getServiceById(serviceId)) return;

    selectService(serviceId);

    window.location.href =
        "locations.html?service=" +
        encodeURIComponent(serviceId);
}

function navigateToAppointment(serviceId, officeId = null) {

    const service = getServiceById(serviceId);

    if (!service || !service.appointment) return;

    if (officeId) {

        const office = getOfficeById(officeId);

        if (!office || !office.services.includes(serviceId)) {

            return;

        }

    }

    selectService(serviceId);

    const parameters = new URLSearchParams();

    parameters.set("service", serviceId);

    if (officeId) {

        selectOffice(officeId);

        parameters.set("office", officeId);

    }

    window.location.href =
        "appointments.html?" +
        parameters.toString();
}

/* ---------- 12. Accessible Status Announcements ---------- */

function announceStatus(message) {

    let region = document.getElementById("dvs-live-region");

    if (!region) {

        region = document.createElement("div");

        region.id = "dvs-live-region";

        region.className = "visually-hidden";

        region.setAttribute("role", "status");

        region.setAttribute("aria-live", "polite");

        region.setAttribute("aria-atomic", "true");

        document.body.appendChild(region);

    }

    region.textContent = message;
}

/* ---------- 13. Shared Feedback Messages ---------- */

function showFeedback(containerId, message, type = "info") {

    const container = document.getElementById(containerId);

    if (!container) return;

    const styles = {

        info: "info-box",

        success: "success-box",

        warning: "warning-box",

        error: "alert alert-danger"

    };

    container.className =
        styles[type] || styles.info;

    container.setAttribute(
        "role",
        type === "error" ? "alert" : "status"
    );

    container.textContent = message;

    container.hidden = false;
}

function clearFeedback(containerId) {

    const container = document.getElementById(containerId);

    if (container) {

        container.textContent = "";

        container.hidden = true;

    }
}

/* ---------- 14. Appointment Reference Generator ---------- */

function generateAppointmentReference() {

    const randomValues = new Uint32Array(2);

    window.crypto.getRandomValues(randomValues);

    const identifier = Array.from(randomValues)

        .map(value =>
            value.toString(36).toUpperCase()
        )

        .join("");

    return "DEMO-" + identifier;
}

/* ---------- 15. Accessibility Initialization ---------- */

function initializeAccessibility() {

    const main = document.getElementById("main-content");

    if (main && !main.hasAttribute("tabindex")) {

        main.setAttribute("tabindex", "-1");

    }

    const searchResults = document.getElementById(
        "service-search-results"
    );

    if (searchResults) {

        searchResults.setAttribute("tabindex", "-1");

    }

    document.querySelectorAll(
        'a[href="#main-content"]'
    ).forEach(link => {

        link.addEventListener("click", () => {

            if (main) {

                main.focus();

            }

        });

    });
}

/* ---------- 16. Shared Account Navigation ---------- */

function updateAccountNavigation() {

    const user = window.DVSAuth?.getCurrentUser() || null;

    document.querySelectorAll(
        "[data-account-link]"
    ).forEach(link => {

        link.href = user
            ? "dashboard.html"
            : "login.html";

        const label = link.querySelector(
            "[data-account-label]"
        );

        if (label) {

            label.textContent = user
                ? "My Account"
                : "Sign in";

        }

    });
}

function initializeAccountNavigation() {

    updateAccountNavigation();

    window.addEventListener(
        "pageshow",
        updateAccountNavigation
    );

    window.addEventListener(
        "storage",
        updateAccountNavigation
    );

    document.addEventListener(
        "visibilitychange",
        function () {

            if (!document.hidden) {

                updateAccountNavigation();

            }

        }
    );

    // Keep the account button synchronized with session expiration.

    window.setInterval(function () {

        if (!document.hidden) {

            updateAccountNavigation();

        }

    }, 15000);
}

/* ---------- 17. Initialize Shared Website ---------- */

function initializeWebsite() {

    renderHeader();

    renderFooter();

    renderPopularServices();

    initializeHomepageWaitTimes();

    initializeServiceSearch();

    initializeOfficeSearch();

    initializeAccessibility();

    initializeAccountNavigation();

}

if (document.readyState === "loading") {

    document.addEventListener(
        "DOMContentLoaded",
        initializeWebsite
    );

} else {

    initializeWebsite();

}

/* ---------- End of Shared Functionality ---------- */
