
/* ==================================================
   MN DVS - High-Fidelity Prototype
   ICS 377 - Interaction Design with User Experience
   Appointment Scheduling and Management
================================================== */

(() => {

    "use strict";

    /* ==============================================
       1. Configuration and Helpers
    ============================================== */

    const STORAGE_KEY = "dvs-appointments-v1";
    const DRAFT_KEY = "dvs-appointment-draft-v1";
    const BOOKING_WINDOW = 60;

    const $ = id => document.getElementById(id);

    const params = new URLSearchParams(
        window.location.search
    );

    const services = DVS_SERVICES;
    const offices = DVS_OFFICES;

    function serviceById(id) {
        return services.find(service => service.id === id);
    }

    function officeById(id) {
        return offices.find(office => office.id === id);
    }

    function setText(id, value) {
        if ($(id)) {
            $(id).textContent = value ?? "—";
        }
    }

    function show(id, visible = true) {
        if ($(id)) {
            $(id).hidden = !visible;
        }
    }

    function safe(value) {
        return escapeHTML(value);
    }

    function officeSupports(office, serviceId) {
        return Boolean(
            office &&
            Array.isArray(office.services) &&
            office.services.includes(serviceId)
        );
    }

    function serviceName(id) {
        return serviceById(id)?.title || "Unknown service";
    }

    function officeName(id) {
        return officeById(id)?.name || "Unknown office";
    }

    function officeAddress(office) {

        if (!office) {
            return "Address unavailable";
        }

        const address = office.address || "";
        const city = office.city || "";
        const zip = office.zip || "";

        if (city && address.includes(city)) {
            return address;
        }

        return [address, city, `MN ${zip}`]
            .filter(Boolean)
            .join(", ");
    }

    function dateString(date) {

        const year = date.getFullYear();

        const month = String(
            date.getMonth() + 1
        ).padStart(2, "0");

        const day = String(
            date.getDate()
        ).padStart(2, "0");

        return `${year}-${month}-${day}`;
    }

    // Calendar and clock are always interpreted in Minnesota time.
    function centralNow(now = new Date()) {
        return new Intl.DateTimeFormat("sv-SE", {
            timeZone: "America/Chicago", year: "numeric", month: "2-digit",
            day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23"
        }).format(now);
    }

    function minBookingDate() {
        return centralNow().slice(0, 10);
    }

    function maxBookingDate() {
        const date = new Date(`${minBookingDate()}T00:00:00Z`);
        date.setUTCDate(date.getUTCDate() + BOOKING_WINDOW);
        return date.toISOString().slice(0, 10);
    }

    // Published hours from the prototype dataset; not a live booking feed.
    function officeBookingHours(office, date) {
        if (!office) return null;
        const weekday = new Date(`${date}T12:00:00Z`).getUTCDay();
        if (weekday === 0 || weekday === 6) return null;
        const hours = office.hours || "";
        const range = hours.includes("Tue:")
            ? (weekday === 2 ? hours.split(";")[1] : hours.split(";")[0])
            : hours;
        const matches = [...range.matchAll(/(\d{1,2}):(\d{2})\s*(AM|PM)/gi)];
        if (matches.length !== 2) return null;
        const minutes = m => (Number(m[1]) % 12 + (m[3].toUpperCase() === "PM" ? 12 : 0)) * 60 + Number(m[2]);
        return [minutes(matches[0]), minutes(matches[1])];
    }

    function displayTime(time) {

        if (!time) {
            return "Not selected";
        }

        const [hours, minutes] = time
            .split(":")
            .map(Number);

        const period = hours >= 12 ? "PM" : "AM";

        return `${hours % 12 || 12}:${String(minutes)
            .padStart(2, "0")} ${period}`;
    }

    function isValidDate(date) {

        if (!/^\d{4}-\d{2}-\d{2}$/.test(date || "")) {
            return false;
        }

        const parsed = new Date(`${date}T12:00:00Z`);

        return (
            !Number.isNaN(parsed.getTime()) &&
            parsed.toISOString().slice(0, 10) === date &&
            date >= minBookingDate() &&
            date <= maxBookingDate() &&
            parsed.getUTCDay() !== 0 &&
            parsed.getUTCDay() !== 6
        );
    }

    function getStatus(appointment) {

        if (appointment.status === "cancelled") {
            return "cancelled";
        }

        const now = new Intl.DateTimeFormat("sv-SE", {
            timeZone: "America/Chicago",
            year: "numeric",
            month: "2-digit",
            day: "2-digit",
            hour: "2-digit",
            minute: "2-digit",
            hourCycle: "h23"
        }).format(new Date());

        const appointmentTime =
            `${appointment.date} ${appointment.time}`;

        return appointmentTime <= now
            ? "past"
            : "upcoming";
    }

    function setFeedback(id, message, type = "info") {

        if (!$(id)) {
            return;
        }

        const classes = {
            info: "info-box",
            success: "success-box",
            warning: "warning-box",
            error: "alert alert-danger"
        };

        $(id).className =
            `${classes[type] || classes.info} mb-4`;

        $(id).textContent = message;

        $(id).hidden = !message;
    }

    /* ==============================================
       2. Appointment Storage
    ============================================== */

    function readAppointments() {

        const raw = localStorage.getItem(personalStorageKey(STORAGE_KEY));

        if (!raw) {
            return [];
        }

        const records = JSON.parse(raw);

        if (!Array.isArray(records)) {
            throw new Error("Invalid appointment storage.");
        }

        return records;
    }

    // Shared simulated slot availability, without exposing other users' records in the UI.
    function readReservedSlots() {
        const slots = [];
        for (let i = 0; i < localStorage.length; i++) {
            const key = localStorage.key(i);
            if (key !== STORAGE_KEY && !key?.startsWith(STORAGE_KEY + ":user:")) continue;
            const records = JSON.parse(localStorage.getItem(key) || "[]");
            if (!Array.isArray(records)) throw new Error("Invalid appointment storage.");
            for (const record of records) {
                if (record && record.status !== "cancelled") {
                    slots.push({ reference: record.reference, officeId: record.officeId,
                        date: record.date, time: record.time, status: record.status });
                }
            }
        }
        return slots;
    }

    function saveAppointments(records) {

        localStorage.setItem(
            personalStorageKey(STORAGE_KEY),
            JSON.stringify(records)
        );
    }

    function findAppointment(reference) {

        return readAppointments().find(
            appointment =>
                appointment.reference === reference
        );
    }

    function readDraft() {

        try {

            return JSON.parse(
                sessionStorage.getItem(personalStorageKey(DRAFT_KEY))
            ) || {};

        } catch {

            return {};

        }
    }

    function saveDraft(selection) {

        try {

            sessionStorage.setItem(
                personalStorageKey(DRAFT_KEY),
                JSON.stringify(selection)
            );

        } catch {

            // The current form remains usable
            // even if draft storage is unavailable.

        }
    }

    function clearDraft() {

        try {

            sessionStorage.removeItem(personalStorageKey(DRAFT_KEY));

        } catch {

            // Ignore unavailable draft storage.

        }
    }

    /* ==============================================
       3. Simulated Appointment Availability
    ============================================== */

    function hashString(value) {

        let hash = 0;

        for (let i = 0; i < value.length; i++) {

            hash = (
                (hash << 5) -
                hash +
                value.charCodeAt(i)
            ) | 0;

        }

        return hash >>> 0;
    }

    function generateTimeSlots(
        officeId,
        date,
        excludeReference = null
    ) {

        if (!officeId || !isValidDate(date)) {
            return [];
        }

        const records = readReservedSlots();

        const slots = [];

        const hours = officeBookingHours(officeById(officeId), date);
        if (!hours) return [];
        const now = centralNow();
        // Simulated 30-minute slots, excluding the noon lunch period.
        for (let start = Math.ceil(hours[0] / 30) * 30; start + 30 <= hours[1]; start += 30) {
                if (start >= 720 && start < 780) continue;
                const time = `${String(Math.floor(start / 60)).padStart(2, "0")}:${String(start % 60).padStart(2, "0")}`;
                if (`${date} ${time}` <= now) continue;

                const seed = hashString(
                    `${officeId}-${date}-${time}`
                );

                // Stable simulated availability.
                // Refreshing does not randomize the slots.

                const simulatedUnavailable =
                    seed % 5 === 0;

                const alreadyBooked = records.some(
                    appointment =>
                        appointment.reference !==
                            excludeReference &&
                        appointment.status !== "cancelled" &&
                        appointment.officeId === officeId &&
                        appointment.date === date &&
                        appointment.time === time
                );

                slots.push({
                    time,
                    available:
                        !simulatedUnavailable &&
                        !alreadyBooked
                });
        }

        return slots;
    }

    /* ==============================================
       4. Appointment Scheduling
    ============================================== */

    function initializeScheduling() {

        const form = $("appointment-form");

        if (!form) {
            return;
        }

        let currentStep = 1;

        const editReference = params.get("reschedule");

        let originalAppointment = null;

        try {

            readAppointments();

            if (editReference) {

                originalAppointment =
                    findAppointment(editReference);

                if (
                    !originalAppointment ||
                    getStatus(originalAppointment) !== "upcoming"
                ) {

                    setFeedback(
                        "appointment-feedback",
                        "This appointment cannot be rescheduled.",
                        "error"
                    );

                    form.hidden = true;

                    return;
                }
            }

        } catch {

            setFeedback(
                "appointment-feedback",
                "Browser storage is unavailable. Open the prototype using a local web server or its hosted website.",
                "error"
            );

            form.hidden = true;

            return;
        }

        const draft = readDraft();

        const selection = {
            serviceId:
                originalAppointment?.serviceId ||
                params.get("service") ||
                draft.serviceId ||
                "",

            officeId:
                originalAppointment?.officeId ||
                params.get("office") ||
                draft.officeId ||
                "",

            date:
                originalAppointment?.date ||
                draft.date ||
                "",

            time:
                originalAppointment?.time ||
                draft.time ||
                ""
        };

        if (
            !serviceById(selection.serviceId)?.appointment
        ) {

            selection.serviceId = "";

        }

        if (
            !officeSupports(
                officeById(selection.officeId),
                selection.serviceId
            )
        ) {

            // Preserve a valid office passed from
            // Locations when no service is selected.

            if (
                selection.serviceId ||
                !officeById(selection.officeId)
            ) {
                selection.officeId = "";
            }

            selection.date = "";
            selection.time = "";
        }

        if (!isValidDate(selection.date)) {

            selection.date = "";
            selection.time = "";

        }

        if (originalAppointment) {

            const heading = document.querySelector(
                ".page-header h1"
            );

            if (heading) {
                heading.textContent =
                    "Reschedule your appointment";
            }

            $("confirm-appointment").innerHTML = `
                <i class="bi bi-check-circle me-2"
                   aria-hidden="true"></i>
                Confirm appointment changes
            `;

            setFeedback(
                "appointment-feedback",
                "Your existing appointment will remain unchanged until you confirm your new selections.",
                "info"
            );
        }

        $("appointment-date").min = minBookingDate();
        $("appointment-date").max = maxBookingDate();

        $("appointment-date").value = selection.date;

        /* ---------- Summary Sidebar ---------- */

        function updateSummary() {

            setText(
                "summary-service",
                selection.serviceId
                    ? serviceName(selection.serviceId)
                    : "Not selected"
            );

            setText(
                "summary-office",
                selection.officeId
                    ? officeName(selection.officeId)
                    : "Not selected"
            );

            setText(
                "summary-date",
                selection.date
                    ? formatDate(selection.date)
                    : "Not selected"
            );

            setText(
                "summary-time",
                displayTime(selection.time)
            );

            saveDraft(selection);
        }

        /* ---------- Service Selection ---------- */

        function renderServices() {

            const eligibleServices = services.filter(
                service => service.appointment
            );

            $("appointment-service-list").innerHTML =
                eligibleServices.map(service => `

                    <label class="content-panel
                                  d-flex align-items-start
                                  gap-3">

                        <input
                            type="radio"
                            class="form-check-input mt-1"
                            name="appointment-service"
                            value="${safe(service.id)}"
                            ${selection.serviceId === service.id
                                ? "checked"
                                : ""}>

                        <span class="flex-grow-1">

                            <strong class="d-block">

                                ${safe(service.title)}

                            </strong>

                            <span class="small text-muted">

                                ${safe(service.description)}

                            </span>

                        </span>

                    </label>

                `).join("");

            updateServiceDetails();
        }

        function updateServiceDetails() {

            const service = serviceById(
                selection.serviceId
            );

            show(
                "appointment-service-details",
                Boolean(service)
            );

            if (!service) {
                return;
            }

            $("appointment-service-details").innerHTML = `

                <strong>

                    ${safe(service.title)}

                </strong>

                <p class="mb-2 mt-1">

                    ${safe(service.description)}

                </p>

                <a href="${service.category === "licenses"
                    ? "licenses.html"
                    : "vehicles.html"}?service=${encodeURIComponent(service.id)}"
                   target="_blank"
                   rel="noopener noreferrer">

                    Review service requirements
                    (opens in a new tab)

                </a>
            `;
        }

        $("appointment-service-list")
            .addEventListener("change", event => {

                if (
                    event.target.name !==
                    "appointment-service"
                ) {
                    return;
                }

                const newService = event.target.value;

                if (selection.serviceId !== newService) {

                    selection.serviceId = newService;

                    if (
                        !officeSupports(
                            officeById(selection.officeId),
                            newService
                        )
                    ) {
                        selection.officeId = "";
                    }

                    selection.date = "";
                    selection.time = "";

                    $("appointment-date").value = "";

                    $("appointment-acknowledgment")
                        .checked = false;
                }

                setText("service-selection-error", "");

                updateServiceDetails();
                updateSummary();

            });

        /* ---------- Office Selection ---------- */

        function renderOffices() {

            const query = $("appointment-office-search")
                .value.trim().toLowerCase();

            const sort = $("appointment-office-sort").value;

            const currentOffices =
                typeof getSharedOfficeWaitTimes === "function"
                    ? getSharedOfficeWaitTimes()
                    : offices;

            const matching = currentOffices.filter(office => {

                const searchable = [
                    office.name,
                    office.city,
                    office.zip,
                    office.address
                ].join(" ").toLowerCase();

                return (
                    officeSupports(
                        office,
                        selection.serviceId
                    ) &&
                    query.split(/\s+/).every(
                        word => searchable.includes(word)
                    )
                );

            });

            matching.sort((a, b) => {

                if (sort === "name") {
                    return a.name.localeCompare(b.name);
                }

                if (sort === "city") {
                    return a.city.localeCompare(b.city);
                }

                return (
                    Number(a.waitTime ?? 999) -
                    Number(b.waitTime ?? 999)
                );

            });

            setText(
                "selected-service-summary",
                `Selected service: ${serviceName(selection.serviceId)}`
            );

            setText(
                "appointment-office-count",
                `${matching.length} compatible office(s) found`
            );

            show(
                "appointment-office-empty",
                matching.length === 0
            );

            $("appointment-office-list").innerHTML =
                matching.map(office => `

                    <label class="office-card
                                  ${selection.officeId === office.id
                                      ? "selected"
                                      : ""}">

                        <div class="d-flex
                                    align-items-start gap-3">

                            <input
                                type="radio"
                                class="form-check-input mt-1"
                                name="appointment-office"
                                value="${safe(office.id)}"
                                ${selection.officeId === office.id
                                    ? "checked"
                                    : ""}>

                            <div class="flex-grow-1">

                                <strong class="d-block">

                                    ${safe(office.name)}

                                </strong>

                                <p class="small text-muted mb-2">

                                    ${safe(officeAddress(office))}

                                </p>

                                <span class="status-badge status-hybrid">

                                    Compatible service

                                </span>

                                <div class="small mt-2">

                                    ${safe(office.operatingStatus || "Hours unknown")} · Simulated walk-in wait:

                                    <strong>

                                        ${Number.isFinite(Number(office.waitTime))
                                            && office.waitTime != null
                                            ? `${Number(office.waitTime)} min`
                                            : (office.operatingStatus || "Unavailable")}

                                    </strong>

                                </div>

                            </div>

                        </div>

                    </label>

                `).join("");
        }

        $("appointment-office-search")
            .addEventListener("input", renderOffices);

        $("appointment-office-sort")
            .addEventListener("change", renderOffices);

        $("clear-appointment-office-search")
            .addEventListener("click", () => {

                $("appointment-office-search").value = "";

                renderOffices();

                $("appointment-office-search").focus();

            });

        $("appointment-office-list")
            .addEventListener("change", event => {

                if (
                    event.target.name !==
                    "appointment-office"
                ) {
                    return;
                }

                if (
                    selection.officeId !== event.target.value
                ) {

                    selection.officeId = event.target.value;

                    selection.date = "";
                    selection.time = "";

                    $("appointment-date").value = "";

                    $("appointment-acknowledgment")
                        .checked = false;
                }

                setText("office-selection-error", "");

                $("appointment-office-list")
                    .querySelectorAll(".office-card")
                    .forEach(card => {

                        card.classList.toggle(
                            "selected",
                            card.querySelector("input").checked
                        );

                    });

                updateSummary();

            });

        /* ---------- Date and Time Selection ---------- */

        function renderTimeSlots() {

            const container = $("appointment-time-slots");

            container.innerHTML = "";

            if (!isValidDate(selection.date)) {

                setText(
                    "appointment-time-message",
                    "Select an eligible weekday to view available appointment times."
                );

                show("appointment-time-message");

                return;
            }

            let slots;

            try {

                slots = generateTimeSlots(
                    selection.officeId,
                    selection.date,
                    editReference
                );

            } catch {

                setText(
                    "appointment-time-message",
                    "Appointment availability could not be loaded."
                );

                show("appointment-time-message");

                return;
            }

            if (
                !slots.some(
                    slot =>
                        slot.time === selection.time &&
                        slot.available
                )
            ) {

                selection.time = "";

            }

            const availableCount = slots.filter(
                slot => slot.available
            ).length;

            setText(
                "appointment-time-message",
                availableCount ? `${availableCount} simulated appointment times available (Central Time).` : "No remaining appointment times. Choose another date or office."
            );

            show("appointment-time-message");

            container.innerHTML = slots.map(slot => `

                <button
                    type="button"
                    class="btn btn-outline-primary time-slot
                           ${selection.time === slot.time
                               ? "selected"
                               : ""}"
                    data-time="${safe(slot.time)}"
                    aria-pressed="${selection.time === slot.time}"
                    ${slot.available ? "" : "disabled"}
                    aria-label="${safe(displayTime(slot.time))}
                        ${slot.available
                            ? "available"
                            : "unavailable"}">

                    ${safe(displayTime(slot.time))}

                    ${slot.available
                        ? ""
                        : '<span class="d-block small">Unavailable</span>'}

                </button>

            `).join("");

            updateSummary();
        }

        $("appointment-date")
            .addEventListener("change", event => {

                selection.date = event.target.value;
                selection.time = "";

                $("appointment-acknowledgment")
                    .checked = false;

                setText("date-selection-error", "");
                setText("time-selection-error", "");

                if (!isValidDate(selection.date)) {

                    setText(
                        "date-selection-error",
                        "Choose today or a future weekday within the next 60 days."
                    );

                    selection.date = "";
                }

                renderTimeSlots();
                updateSummary();

            });

        $("appointment-time-slots")
            .addEventListener("click", event => {

                const button = event.target.closest(
                    "[data-time]"
                );

                if (!button || button.disabled) {
                    return;
                }

                selection.time = button.dataset.time;

                $("appointment-acknowledgment")
                    .checked = false;

                $("appointment-time-slots")
                    .querySelectorAll("[data-time]")
                    .forEach(slot => {

                        const selected =
                            slot.dataset.time === selection.time;

                        slot.classList.toggle(
                            "selected",
                            selected
                        );

                        slot.setAttribute(
                            "aria-pressed",
                            String(selected)
                        );

                    });

                setText("time-selection-error", "");

                updateSummary();

            });

        /* ---------- Review Appointment ---------- */

        function renderReview() {

            const service = serviceById(
                selection.serviceId
            );

            const office = officeById(
                selection.officeId
            );

            setText(
                "review-service",
                service?.title
            );

            setText(
                "review-office",
                office?.name
            );

            setText(
                "review-office-address",
                officeAddress(office)
            );

            setText(
                "review-date",
                formatDate(selection.date)
            );

            setText(
                "review-time",
                displayTime(selection.time)
            );

            const documents = Array.isArray(service?.documents)
                ? service.documents
                : [];

            $("review-documents").innerHTML =
                documents.length
                    ? documents.map(document => `
                        <li>${safe(document)}</li>
                    `).join("")
                    : "<li>Review the official service requirements.</li>";
        }

        /* ---------- Step Validation ---------- */

        function validateStep(step) {

            if (step === 1) {

                if (
                    !serviceById(selection.serviceId)
                        ?.appointment
                ) {

                    setText(
                        "service-selection-error",
                        "Please select an appointment service."
                    );

                    $("appointment-service-list")
                        .querySelector("input")?.focus();

                    return false;
                }
            }

            if (step === 2) {

                if (
                    !officeSupports(
                        officeById(selection.officeId),
                        selection.serviceId
                    )
                ) {

                    setText(
                        "office-selection-error",
                        "Please select a compatible office."
                    );

                    $("appointment-office-list")
                        .querySelector("input")?.focus();

                    return false;
                }
            }

            if (step === 3) {

                if (!isValidDate(selection.date)) {

                    setText(
                        "date-selection-error",
                        "Please choose today or a future weekday within the next 60 days."
                    );

                    $("appointment-date").focus();

                    return false;
                }

                let available = false;

                try {

                    available = generateTimeSlots(
                        selection.officeId,
                        selection.date,
                        editReference
                    ).some(
                        slot =>
                            slot.time === selection.time &&
                            slot.available
                    );

                } catch {

                    setText(
                        "time-selection-error",
                        "Appointment availability could not be verified."
                    );

                    return false;
                }

                if (!available) {

                    setText(
                        "time-selection-error",
                        "Please select an available appointment time."
                    );

                    return false;
                }
            }

            if (step === 4) {

                if (
                    !$("appointment-acknowledgment").checked
                ) {

                    setText(
                        "acknowledgment-error",
                        "Please acknowledge that this is a simulated appointment."
                    );

                    $("appointment-acknowledgment").focus();

                    return false;
                }
            }

            return true;
        }

        /* ---------- Step Navigation ---------- */

        function goToStep(step, focus = true) {

            currentStep = step;

            for (let i = 1; i <= 4; i++) {

                show(
                    `appointment-step-${i}`,
                    i === step
                );

            }

            document.querySelectorAll(
                "#appointment-stepper [data-step]"
            ).forEach(element => {

                const number = Number(
                    element.dataset.step
                );

                element.classList.toggle(
                    "active",
                    number === step
                );

                element.classList.toggle(
                    "completed",
                    number < step
                );

                if (number === step) {

                    element.setAttribute(
                        "aria-current",
                        "step"
                    );

                } else {

                    element.removeAttribute("aria-current");

                }

            });

            setText(
                "appointment-step-status",
                `Step ${step} of 4`
            );

            if (step === 2) {

                renderOffices();

            }

            if (step === 3) {

                setText(
                    "selected-office-summary",
                    `Selected office: ${officeName(selection.officeId)}`
                );

                $("appointment-date").min = minBookingDate();
                $("appointment-date").max = maxBookingDate();
                $("appointment-date").value =
                    selection.date;

                renderTimeSlots();

            }

            if (step === 4) {

                renderReview();

            }

            updateSummary();

            if (focus) {

                $(`step-${step}-heading`)?.focus();

            }
        }

        form.addEventListener("click", event => {

            const next = event.target.closest(
                "[data-next-step]"
            );

            const back = event.target.closest(
                "[data-back-step]"
            );

            const edit = event.target.closest(
                "[data-edit-step]"
            );

            if (next && validateStep(currentStep)) {

                goToStep(
                    Number(next.dataset.nextStep)
                );

            }

            if (back) {

                goToStep(
                    Number(back.dataset.backStep)
                );

            }

            if (edit) {

                goToStep(
                    Number(edit.dataset.editStep)
                );

            }

        });

        $("appointment-acknowledgment")
            .addEventListener("change", () => {

                setText("acknowledgment-error", "");

            });

        /* ---------- Save Appointment ---------- */

        form.addEventListener("submit", event => {

            event.preventDefault();

            if (currentStep !== 4) {

                if (validateStep(currentStep)) {
                    goToStep(currentStep + 1);
                }

                return;
            }

            for (let step = 1; step <= 4; step++) {

                if (!validateStep(step)) {

                    goToStep(step);

                    validateStep(step);

                    return;
                }
            }

            const button = $("confirm-appointment");

            button.disabled = true;

            try {

                const records = readAppointments();

                const existing = editReference
                    ? records.find(
                        appointment =>
                            appointment.reference === editReference
                    )
                    : null;

                if (
                    editReference &&
                    (
                        !existing ||
                        getStatus(existing) !== "upcoming"
                    )
                ) {
                    throw new Error(
                        "This appointment is no longer eligible for rescheduling."
                    );
                }

                const stillAvailable = generateTimeSlots(
                    selection.officeId,
                    selection.date,
                    editReference
                ).some(
                    slot =>
                        slot.time === selection.time &&
                        slot.available
                );

                if (!stillAvailable) {

                    goToStep(3);

                    setText(
                        "time-selection-error",
                        "This time is no longer available. Choose another time."
                    );

                    return;
                }

                const reference =
                    existing?.reference ||
                    generateAppointmentReference();

                const appointment = {

                    reference,

                    serviceId: selection.serviceId,

                    officeId: selection.officeId,

                    date: selection.date,

                    time: selection.time,

                    status: "scheduled",

                    createdAt:
                        existing?.createdAt ||
                        new Date().toISOString(),

                    updatedAt:
                        new Date().toISOString(),

                    checklist:
                        existing?.serviceId === selection.serviceId
                            ? existing.checklist || []
                            : [],

                    rescheduleCount:
                        (existing?.rescheduleCount || 0) +
                        (existing ? 1 : 0)

                };

                if (existing) {

                    const index = records.findIndex(
                        record =>
                            record.reference === reference
                    );

                    records[index] = appointment;

                } else {

                    records.push(appointment);

                }

                saveAppointments(records);

                clearDraft();

                window.location.href =
                    "confirmation.html?reference=" +
                    encodeURIComponent(reference) +
                    (existing ? "&updated=1" : "");

            } catch (error) {

                setFeedback(
                    "appointment-feedback",
                    error.message ||
                    "The appointment could not be saved. Please try again.",
                    "error"
                );

            } finally {

                button.disabled = false;

            }

        });

        // Refresh only when a slot expires, preserving keyboard focus otherwise.
        let lastClock = centralNow();
        setInterval(() => {
            const now = centralNow();
            if (now === lastClock) return;
            lastClock = now;
            if (currentStep === 3) {
                $("appointment-date").min = minBookingDate();
                $("appointment-date").max = maxBookingDate();
                const buttons = [...$("appointment-time-slots").querySelectorAll("[data-time]")];
                if (buttons.some(button => `${selection.date} ${button.dataset.time}` <= now) || !isValidDate(selection.date)) {
                    renderTimeSlots();
                }
            }
        }, 1000);

        renderServices();

        goToStep(1, false);
    }

    /* ==============================================
       5. Appointment Confirmation
    ============================================== */

    function initializeConfirmation() {

        if (!$("confirmation-loading")) {
            return;
        }

        const reference = params.get("reference");

        let appointment;

        try {

            appointment = findAppointment(reference);

        } catch {

            appointment = null;

        }

        show("confirmation-loading", false);

        if (!appointment) {

            show("confirmation-empty");

            return;
        }

        const service = serviceById(
            appointment.serviceId
        );

        const office = officeById(
            appointment.officeId
        );

        const status = getStatus(appointment);

        show("confirmation-content");

        setText(
            "confirmation-reference",
            appointment.reference
        );

        setText(
            "confirmation-service",
            serviceName(appointment.serviceId)
        );

        setText(
            "confirmation-service-description",
            service?.description || ""
        );

        setText(
            "confirmation-office",
            officeName(appointment.officeId)
        );

        setText(
            "confirmation-address",
            officeAddress(office)
        );

        setText(
            "confirmation-date",
            formatDate(appointment.date)
        );

        setText(
            "confirmation-time",
            displayTime(appointment.time)
        );

        setText(
            "confirmation-created",
            new Date(appointment.createdAt)
                .toLocaleString("en-US")
        );

        setText(
            "confirmation-office-name",
            officeName(appointment.officeId)
        );

        setText(
            "confirmation-office-location",
            officeAddress(office)
        );

        setText(
            "confirmation-office-phone",
            office?.phone || "Contact the official office."
        );

        /* ---------- Confirmation Status ---------- */

        if (status === "cancelled") {

            setText(
                "confirmation-heading",
                "Appointment cancelled"
            );

            setText(
                "confirmation-message",
                "This demonstration appointment has been cancelled."
            );

            setText(
                "confirmation-status",
                "Cancelled"
            );

            $("confirmation-status").className =
                "badge text-bg-danger";

            document.querySelector(
                ".confirmation-icon"
            ).innerHTML = `
                <i class="bi bi-calendar-x text-danger"
                   aria-hidden="true"></i>
            `;

        } else if (status === "past") {

            setText(
                "confirmation-heading",
                "Past appointment"
            );

            setText(
                "confirmation-message",
                "The scheduled date and time have passed."
            );

            setText(
                "confirmation-status",
                "Past appointment"
            );

            document.querySelector(
                ".confirmation-icon"
            ).innerHTML = `
                <i class="bi bi-clock-history"
                   aria-hidden="true"></i>
            `;

        } else {

            setText(
                "confirmation-status",
                "Scheduled demo appointment"
            );

            if (params.get("updated") === "1") {

                setText(
                    "confirmation-heading",
                    "Appointment rescheduled!"
                );

                setText(
                    "confirmation-message",
                    "Your appointment changes have been saved successfully."
                );
            }
        }

        /* ---------- Office Information ---------- */

        if (office?.hours) {

            let hours;

            if (Array.isArray(office.hours)) {

                hours = office.hours.map(item =>
                    typeof item === "object"
                        ? Object.values(item).join(": ")
                        : item
                ).join("\n");

            } else if (
                typeof office.hours === "object"
            ) {

                hours = Object.entries(office.hours)
                    .map(([day, time]) =>
                        `${day}: ${time}`
                    ).join("\n");

            } else {

                hours = office.hours;

            }

            setText(
                "confirmation-office-hours",
                hours
            );

            $("confirmation-office-hours")
                .style.whiteSpace = "pre-line";

        } else {

            setText(
                "confirmation-office-hours",
                "Verify hours with the official office."
            );

        }

        if (office) {

            $("confirmation-directions").href =
                "https://www.google.com/maps/dir/?api=1&destination=" +
                encodeURIComponent(officeAddress(office));

            show("confirmation-directions");

            const officialUrl =
                office.officialUrl || office.source;

            if (
                typeof officialUrl === "string" &&
                /^https:\/\//i.test(officialUrl)
            ) {

                $("confirmation-office-website").href =
                    officialUrl;

                show("confirmation-office-website");

            }
        }

        if (service) {

            $("confirmation-service-link").href =
                (
                    service.category === "licenses"
                        ? "licenses.html"
                        : "vehicles.html"
                ) +
                "?service=" +
                encodeURIComponent(service.id);

            show("confirmation-service-link");

            const notes = Array.isArray(service.notes)
                ? service.notes
                : service.notes
                    ? [service.notes]
                    : [];

            if (notes.length) {

                $("confirmation-notes-content").innerHTML =
                    notes.map(note => `
                        <p>${safe(note)}</p>
                    `).join("");

                show("confirmation-service-notes");

            }
        }

        if (status === "upcoming") {

            $("confirmation-reschedule").href =
                "appointments.html?reschedule=" +
                encodeURIComponent(reference);

            show("confirmation-reschedule");

        }

        /* ---------- Copy and Print ---------- */

        $("copy-confirmation-reference")
            .addEventListener("click", async () => {

                try {

                    await navigator.clipboard.writeText(
                        appointment.reference
                    );

                    setText(
                        "copy-reference-feedback",
                        "Confirmation reference copied."
                    );

                } catch {

                    setText(
                        "copy-reference-feedback",
                        "Select the reference number and copy it manually."
                    );

                }

            });

        $("print-confirmation")
            .addEventListener("click", () => {

                window.print();

            });

        /* ---------- Document Checklist ---------- */

        const documents = Array.isArray(service?.documents)
            ? service.documents
            : [];

        let checked = new Set(
            (appointment.checklist || []).filter(
                index =>
                    Number.isInteger(index) &&
                    index >= 0 &&
                    index < documents.length
            )
        );

        function updateChecklistProgress() {

            const total = documents.length;

            const count = checked.size;

            const percentage = total
                ? Math.round(count / total * 100)
                : 0;

            setText(
                "confirmation-checklist-count",
                `${count} of ${total} items ready`
            );

            $("confirmation-progress-bar")
                .style.width = `${percentage}%`;

            $("confirmation-checklist-progress")
                .setAttribute(
                    "aria-valuenow",
                    String(percentage)
                );

            show(
                "confirmation-checklist-complete",
                total > 0 && count === total
            );
        }

        function persistChecklist() {

            try {

                const records = readAppointments();

                const record = records.find(
                    item => item.reference === reference
                );

                if (!record) {
                    throw new Error("Appointment not found.");
                }

                record.checklist = Array.from(checked);

                saveAppointments(records);

            } catch {

                announceStatus(
                    "Checklist changes could not be saved."
                );

                window.alert(
                    "Checklist changes could not be saved in this browser."
                );

            }
        }

        function renderChecklist() {

            $("confirmation-document-list").innerHTML =
                documents.map((document, index) => `

                    <div class="checklist-item">

                        <input
                            type="checkbox"
                            class="form-check-input"
                            id="confirmation-document-${index}"
                            data-document-index="${index}"
                            ${checked.has(index)
                                ? "checked"
                                : ""}>

                        <label
                            for="confirmation-document-${index}">

                            ${safe(document)}

                        </label>

                    </div>

                `).join("");

            show(
                "confirmation-checklist-empty",
                documents.length === 0
            );

            $("reset-confirmation-checklist").disabled =
                documents.length === 0;

            updateChecklistProgress();
        }

        $("confirmation-document-list")
            .addEventListener("change", event => {

                if (
                    !event.target.matches(
                        "[data-document-index]"
                    )
                ) {
                    return;
                }

                const index = Number(
                    event.target.dataset.documentIndex
                );

                if (event.target.checked) {

                    checked.add(index);

                } else {

                    checked.delete(index);

                }

                persistChecklist();

                updateChecklistProgress();

            });

        $("reset-confirmation-checklist")
            .addEventListener("click", () => {

                checked.clear();

                persistChecklist();

                renderChecklist();

                announceStatus(
                    "Document checklist reset."
                );

            });

        renderChecklist();
    }

    /* ==============================================
       6. Appointment Management
    ============================================== */

    function initializeManagement() {

        if (!$("manage-appointment-list")) {
            return;
        }

        let filter = "upcoming";

        let cancelReference = null;

        let rescheduleReference = null;

        const cancelModal = bootstrap.Modal
            .getOrCreateInstance(
                $("cancel-appointment-modal")
            );

        const rescheduleModal = bootstrap.Modal
            .getOrCreateInstance(
                $("reschedule-appointment-modal")
            );

        const filterTitles = {

            upcoming: "Upcoming appointments",

            past: "Past appointments",

            cancelled: "Cancelled appointments",

            all: "All appointments"

        };

        /* ---------- Appointment Cards ---------- */

        function renderAppointmentCard(appointment) {

            const status = getStatus(appointment);

            const statusLabels = {
                upcoming: "Scheduled",
                past: "Past",
                cancelled: "Cancelled"
            };

            const statusClasses = {
                upcoming: "text-bg-success",
                past: "text-bg-secondary",
                cancelled: "text-bg-danger"
            };

            const office = officeById(
                appointment.officeId
            );

            return `

                <article class="content-panel compact-appointment">

                    <div class="d-flex flex-wrap
                                justify-content-between
                                align-items-start gap-2">

                        <div>

                            <h3 class="h5 mb-2">

                                ${safe(serviceName(
                                    appointment.serviceId
                                ))}

                            </h3>

                            

                        </div>

                        <span class="badge
                                     ${statusClasses[status]}">

                            ${statusLabels[status]}

                        </span>

                    </div>

                    <hr>

                    <div class="d-grid gap-3">

                        <div class="d-flex
                                    align-items-start gap-2">

                            <i class="bi bi-geo-alt text-primary"
                               aria-hidden="true"></i>

                            <div>

                                <strong>

                                    ${safe(officeName(
                                        appointment.officeId
                                    ))}

                                </strong>

                                

                            </div>

                        </div>

                        <div>

                            <i class="bi bi-calendar me-2 text-primary"
                               aria-hidden="true"></i>

                            ${safe(formatDate(appointment.date))}

                        </div>

                        <div>

                            <i class="bi bi-clock me-2 text-primary"
                               aria-hidden="true"></i>

                            ${safe(displayTime(appointment.time))}

                        </div>

                        ${appointment.rescheduleCount > 0
                            ? `<div class="small text-muted">
                                Previously rescheduled
                               </div>`
                            : ""}

                        ${appointment.cancelledAt
                            ? `<div class="small text-muted">
                                Cancelled:
                                ${safe(new Date(
                                    appointment.cancelledAt
                                ).toLocaleString("en-US"))}
                               </div>`
                            : ""}

                    </div>

                    <details class="compact-disclosure my-3">
                        <summary>Appointment information</summary>
                        <div class="small pt-2">Reference: ${safe(appointment.reference)}</div>
                        <div class="small">${safe(officeAddress(office))}</div>
                    </details>
                    <div class="d-flex flex-wrap gap-2">

                        <a
                            href="confirmation.html?reference=${encodeURIComponent(
                                appointment.reference
                            )}"
                            class="btn btn-primary">

                            <i class="bi bi-eye me-1"
                               aria-hidden="true"></i>

                            View details

                        </a>

                        ${status === "upcoming" ? `

                            <button
                                type="button"
                                class="btn btn-outline-primary"
                                data-reschedule="${safe(
                                    appointment.reference
                                )}">

                                <i class="bi bi-calendar2-event me-1"
                                   aria-hidden="true"></i>

                                Reschedule

                            </button>

                            <button
                                type="button"
                                class="btn btn-outline-danger"
                                data-cancel="${safe(
                                    appointment.reference
                                )}">

                                <i class="bi bi-calendar-x me-1"
                                   aria-hidden="true"></i>

                                Cancel appointment

                            </button>

                        ` : ""}

                    </div>

                </article>

            `;
        }

        /* ---------- Search, Sort and Filter ---------- */

        function renderManagement() {

            show("manage-appointments-loading", false);

            show("manage-storage-error", false);

            show("manage-appointments-empty", false);

            show("manage-appointments-no-results", false);

            let records;

            try {

                records = readAppointments();

            } catch {

                $("manage-appointment-list").innerHTML = "";

                show("manage-storage-error");

                return;

            }

            setText(
                "upcoming-appointment-count",
                records.filter(
                    item => getStatus(item) === "upcoming"
                ).length
            );

            setText(
                "past-appointment-count",
                records.filter(
                    item => getStatus(item) === "past"
                ).length
            );

            setText(
                "cancelled-appointment-count",
                records.filter(
                    item => getStatus(item) === "cancelled"
                ).length
            );

            setText(
                "manage-results-heading",
                filterTitles[filter]
            );

            const query = $("manage-appointment-search")
                .value.trim().toLowerCase();

            const sort = $("manage-appointment-sort").value;

            const matching = records.filter(appointment => {

                const searchable = [

                    appointment.reference,

                    serviceName(appointment.serviceId),

                    officeName(appointment.officeId),

                    officeById(appointment.officeId)?.city

                ].join(" ").toLowerCase();

                return (
                    (
                        filter === "all" ||
                        getStatus(appointment) === filter
                    ) &&
                    query.split(/\s+/).every(
                        word => searchable.includes(word)
                    )
                );

            });

            matching.sort((a, b) => {

                if (sort === "service") {

                    return serviceName(a.serviceId)
                        .localeCompare(
                            serviceName(b.serviceId)
                        );

                }

                if (sort === "created-desc") {

                    return b.createdAt.localeCompare(
                        a.createdAt
                    );

                }

                const first = `${a.date}T${a.time}`;
                const second = `${b.date}T${b.time}`;

                return sort === "date-desc"
                    ? second.localeCompare(first)
                    : first.localeCompare(second);

            });

            setText(
                "manage-results-count",
                `${matching.length} appointment(s) found`
            );

            $("manage-appointment-list").innerHTML =
                matching.map(renderAppointmentCard).join("");

            show(
                "manage-appointments-empty",
                records.length === 0
            );

            show(
                "manage-appointments-no-results",
                records.length > 0 &&
                matching.length === 0
            );
        }

        function changeFilter(value) {

            filter = value;

            document.querySelectorAll(
                "[data-appointment-filter]"
            ).forEach(button => {

                const active =
                    button.dataset.appointmentFilter === filter;

                button.classList.toggle(
                    "btn-primary",
                    active
                );

                button.classList.toggle(
                    "btn-outline-primary",
                    !active
                );

                button.setAttribute(
                    "aria-pressed",
                    String(active)
                );

            });

            renderManagement();
        }

        $("manage-search-form")
            .addEventListener("submit", event => {

                event.preventDefault();

                renderManagement();

            });

        $("manage-appointment-search")
            .addEventListener("input", renderManagement);

        $("manage-appointment-sort")
            .addEventListener("change", renderManagement);

        $("clear-manage-search")
            .addEventListener("click", () => {

                $("manage-appointment-search").value = "";

                renderManagement();

                $("manage-appointment-search").focus();

            });

        $("show-all-appointments")
            .addEventListener("click", () => {

                $("manage-appointment-search").value = "";

                changeFilter("all");

            });

        $("appointment-status-filters")
            .addEventListener("click", event => {

                const button = event.target.closest(
                    "[data-appointment-filter]"
                );

                if (button) {

                    changeFilter(
                        button.dataset.appointmentFilter
                    );

                }

            });

        /* ---------- Modal Details ---------- */

        function fillModal(prefix, appointment) {

            setText(
                `${prefix}-appointment-reference`,
                appointment.reference
            );

            setText(
                `${prefix}-appointment-service`,
                serviceName(appointment.serviceId)
            );

            setText(
                `${prefix}-appointment-office`,
                officeName(appointment.officeId)
            );

            setText(
                `${prefix}-appointment-datetime`,
                `${formatDate(appointment.date)} at ${displayTime(
                    appointment.time
                )}`
            );
        }

        $("manage-appointment-list")
            .addEventListener("click", event => {

                const cancelButton = event.target.closest(
                    "[data-cancel]"
                );

                const rescheduleButton = event.target.closest(
                    "[data-reschedule]"
                );

                try {

                    if (cancelButton) {

                        const appointment = findAppointment(
                            cancelButton.dataset.cancel
                        );

                        if (
                            !appointment ||
                            getStatus(appointment) !== "upcoming"
                        ) {

                            renderManagement();

                            return;

                        }

                        cancelReference = appointment.reference;

                        fillModal("cancel", appointment);

                        $("cancel-appointment-acknowledgment")
                            .checked = false;

                        $("confirm-cancel-appointment")
                            .disabled = true;

                        setText(
                            "cancel-appointment-error",
                            ""
                        );

                        cancelModal.show(cancelButton);
                    }

                    if (rescheduleButton) {

                        const appointment = findAppointment(
                            rescheduleButton.dataset.reschedule
                        );

                        if (
                            !appointment ||
                            getStatus(appointment) !== "upcoming"
                        ) {

                            renderManagement();

                            return;

                        }

                        rescheduleReference =
                            appointment.reference;

                        fillModal(
                            "reschedule",
                            appointment
                        );

                        rescheduleModal.show(
                            rescheduleButton
                        );
                    }

                } catch {

                    setFeedback(
                        "manage-appointment-feedback",
                        "The requested appointment could not be accessed.",
                        "error"
                    );

                }

            });

        /* ---------- Cancel Appointment ---------- */

        $("cancel-appointment-acknowledgment")
            .addEventListener("change", event => {

                $("confirm-cancel-appointment")
                    .disabled = !event.target.checked;

            });

        $("confirm-cancel-appointment")
            .addEventListener("click", () => {

                if (
                    !cancelReference ||
                    !$("cancel-appointment-acknowledgment")
                        .checked
                ) {
                    return;
                }

                try {

                    const records = readAppointments();

                    const appointment = records.find(
                        item =>
                            item.reference === cancelReference
                    );

                    if (
                        !appointment ||
                        getStatus(appointment) !== "upcoming"
                    ) {

                        throw new Error(
                            "This appointment can no longer be cancelled."
                        );

                    }

                    appointment.status = "cancelled";

                    appointment.cancelledAt =
                        new Date().toISOString();

                    appointment.updatedAt =
                        new Date().toISOString();

                    saveAppointments(records);

                    cancelModal.hide();

                    cancelReference = null;

                    $("manage-appointment-search").value = "";

                    changeFilter("cancelled");

                    setFeedback(
                        "manage-appointment-feedback",
                        "Your demonstration appointment has been cancelled successfully.",
                        "success"
                    );

                    $("manage-results-heading")
                        .setAttribute("tabindex", "-1");

                    $("manage-results-heading").focus();

                } catch (error) {

                    setText(
                        "cancel-appointment-error",
                        error.message ||
                        "Unable to cancel the appointment."
                    );

                }

            });

        /* ---------- Reschedule Appointment ---------- */

        $("continue-reschedule-appointment")
            .addEventListener("click", () => {

                if (!rescheduleReference) {
                    return;
                }
                try {
                    const appointment = findAppointment(rescheduleReference);
                    if (!appointment || getStatus(appointment) !== "upcoming") {
                        rescheduleModal.hide();
                        renderManagement();
                        return;
                    }
                } catch {
                    rescheduleModal.hide();
                    renderManagement();
                    return;
                }

                window.location.href =
                    "appointments.html?reschedule=" +
                    encodeURIComponent(
                        rescheduleReference
                    );

            });

        /* ---------- Synchronize Management ---------- */

        window.addEventListener("storage", event => {

            if (event.key === personalStorageKey(STORAGE_KEY) || event.key === null) {

                renderManagement();

            }

        });

        window.addEventListener("pageshow", event => {

            if (event.persisted) {

                renderManagement();

            }

        });

        renderManagement();
    }

    /* ==============================================
       7. Initialize Appointment Pages
    ============================================== */

    function initializeAppointments() {

        initializeScheduling();

        initializeConfirmation();

        initializeManagement();

    }

    if (document.readyState === "loading") {

        document.addEventListener(
            "DOMContentLoaded",
            initializeAppointments
        );

    } else {

        initializeAppointments();

    }

})();
