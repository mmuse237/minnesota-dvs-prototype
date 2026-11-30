
"use strict";

// ==========================================
// MY DVS — DEMONSTRATION AUTHENTICATION
// ==========================================

const DVSAuth = (() => {

    const USERS_KEY = "dvs-users-v1";
    const SESSION_KEY = "dvs-session-v1";

    const SESSION_TIMEOUT = 30 * 60 * 1000;

    const DEMO_ACCOUNT = {
        id: "demo-user",
        firstName: "Demo",
        lastName: "User",
        email: "demo@example.com",
        createdAt: "2026-01-01T00:00:00.000Z",
        isDemo: true
    };

    // ==========================================
    // ACCOUNT STORAGE
    // ==========================================

    function getUsers() {

        const stored = localStorage.getItem(USERS_KEY);

        if (!stored) return [];

        const users = JSON.parse(stored);

        if (!Array.isArray(users)) {
            throw new Error("Account storage is unavailable.");
        }

        return users;

    }

    function saveUsers(users) {

        localStorage.setItem(
            USERS_KEY,
            JSON.stringify(users)
        );

    }

    function normalizeEmail(email) {

        return String(email || "")
            .trim()
            .toLowerCase();

    }

    function generateUserId() {

        return `user-${crypto.randomUUID()}`;

    }

    // ==========================================
    // DEMONSTRATION PASSWORD HASHING
    // ==========================================

    async function hashPassword(password, salt) {

        if (!window.crypto?.subtle) {

            throw new Error(
                "Please access this prototype through localhost or HTTPS."
            );

        }

        const encoder = new TextEncoder();

        const key = await crypto.subtle.importKey(
            "raw",
            encoder.encode(password),
            "PBKDF2",
            false,
            ["deriveBits"]
        );

        const hash = await crypto.subtle.deriveBits(
            {
                name: "PBKDF2",
                salt: encoder.encode(salt),
                iterations: 600000,
                hash: "SHA-256"
            },
            key,
            256
        );

        return Array.from(new Uint8Array(hash))
            .map(byte => byte.toString(16).padStart(2, "0"))
            .join("");

    }

    function generateSalt() {

        const bytes = crypto.getRandomValues(
            new Uint8Array(16)
        );

        return Array.from(bytes)
            .map(byte => byte.toString(16).padStart(2, "0"))
            .join("");

    }

    // ==========================================
    // PASSWORD VALIDATION
    // ==========================================

    function validatePassword(password) {

        return {
            length: password.length >= 8 &&
                    password.length <= 128,

            uppercase: /[A-Z]/.test(password),

            lowercase: /[a-z]/.test(password),

            number: /[0-9]/.test(password)
        };

    }

    function isPasswordValid(password) {

        return Object.values(
            validatePassword(password)
        ).every(Boolean);

    }

    // ==========================================
    // SESSION MANAGEMENT
    // ==========================================

    function createSession(user) {

        const session = {

            userId: user.id,

            createdAt: Date.now(),

            lastActivity: Date.now()

        };

        sessionStorage.setItem(
            SESSION_KEY,
            JSON.stringify(session)
        );

        return session;

    }

    function getSession() {

        try {

            const session = JSON.parse(
                sessionStorage.getItem(SESSION_KEY) || "null"
            );

            if (!session) return null;

            if (
                !session.userId ||
                !Number.isFinite(session.lastActivity) ||
                Date.now() - session.lastActivity >= SESSION_TIMEOUT
            ) {

                clearSession();

                return null;

            }

            return session;

        } catch (error) {

            return null;

        }

    }

    function updateActivity() {

        const session = getSession();

        if (!session) return;

        session.lastActivity = Date.now();

        sessionStorage.setItem(
            SESSION_KEY,
            JSON.stringify(session)
        );

    }

    function clearSession() {

        sessionStorage.removeItem(SESSION_KEY);

    }

    function getCurrentUser() {

        const session = getSession();

        if (!session) return null;

        if (session.userId === DEMO_ACCOUNT.id) {

            return { ...DEMO_ACCOUNT };

        }

        try {

            const user = getUsers().find(
                item => item.id === session.userId
            );

            if (!user) {

                clearSession();

                return null;

            }

            // Do not expose password information.

            return {
                id: user.id,
                firstName: user.firstName,
                lastName: user.lastName,
                email: user.email,
                createdAt: user.createdAt,
                isDemo: false
            };

        } catch (error) {

            return null;

        }

    }

    function isAuthenticated() {

        return Boolean(getCurrentUser());

    }

    // ==========================================
    // ACCOUNT REGISTRATION
    // ==========================================

    async function register(account) {

        const firstName = String(
            account.firstName || ""
        ).trim();

        const lastName = String(
            account.lastName || ""
        ).trim();

        const email = normalizeEmail(account.email);

        const password = String(
            account.password || ""
        );

        const confirmPassword = String(
            account.confirmPassword || ""
        );

        if (!firstName || !lastName || !email || !password) {

            throw new Error(
                "Please complete all required fields."
            );

        }

        if (firstName.length > 50 || lastName.length > 50) {

            throw new Error(
                "Names must contain no more than 50 characters."
            );

        }

        if (
            email.length > 254 ||
            !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
        ) {

            throw new Error(
                "Please enter a valid fictional email address."
            );

        }

        // Restrict registration to fictional example domains.

        const allowedDomains = [
            "example.com",
            "example.org",
            "example.net"
        ];

        const domain = email.split("@")[1];

        if (!allowedDomains.includes(domain)) {

            throw new Error(
                "For your privacy, use a fictional email ending in example.com, example.org or example.net."
            );

        }

        if (!isPasswordValid(password)) {

            throw new Error(
                "Your password must meet all listed requirements."
            );

        }

        if (password !== confirmPassword) {

            throw new Error(
                "Your passwords do not match."
            );

        }

        if (!account.consent) {

            throw new Error(
                "Please acknowledge the demonstration privacy notice."
            );

        }

        if (email === DEMO_ACCOUNT.email) {

            throw new Error(
                "This email is reserved for the quick demo account."
            );

        }

        let users = getUsers();

        if (users.some(user => user.email === email)) {

            throw new Error(
                "An account with this email already exists."
            );

        }

        const salt = generateSalt();

        const passwordHash = await hashPassword(
            password,
            salt
        );

        // Recheck after asynchronous password hashing.

        users = getUsers();

        if (users.some(user => user.email === email)) {

            throw new Error(
                "An account with this email already exists."
            );

        }

        const newUser = {

            id: generateUserId(),

            firstName,

            lastName,

            email,

            salt,

            passwordHash,

            createdAt: new Date().toISOString(),

            isDemo: false

        };

        users.push(newUser);

        saveUsers(users);

        createSession(newUser);

        return getCurrentUser();

    }

    // ==========================================
    // LOGIN
    // ==========================================

    async function login(email, password) {

        const normalizedEmail = normalizeEmail(email);

        if (!normalizedEmail || !password) {

            throw new Error(
                "Please enter your email and password."
            );

        }

        if (
            normalizedEmail === DEMO_ACCOUNT.email &&
            password === "DemoPass123"
        ) {

            return loginDemo();

        }

        const user = getUsers().find(
            item => item.email === normalizedEmail
        );

        if (!user) {

            throw new Error(
                "The email or password you entered is incorrect."
            );

        }

        const passwordHash = await hashPassword(
            password,
            user.salt
        );

        if (passwordHash !== user.passwordHash) {

            throw new Error(
                "The email or password you entered is incorrect."
            );

        }

        createSession(user);

        return getCurrentUser();

    }

    // ==========================================
    // QUICK DEMO ACCESS
    // ==========================================

    function loginDemo() {

        createSession(DEMO_ACCOUNT);

        return getCurrentUser();

    }

    // ==========================================
    // LOGOUT
    // ==========================================

    function logout(redirect = true) {

        clearSession();

        if (redirect) {

            window.location.href =
                "login.html?status=logged-out";

        }

    }

    // ==========================================
    // PROTECTED PAGE ACCESS
    // ==========================================

    function requireAuth() {

        const user = getCurrentUser();

        if (!user) {

            const page = window.location.pathname
                .split("/")
                .pop();

            const destination =
                page + window.location.search;

            window.location.replace(
                `login.html?status=required&return=${encodeURIComponent(destination)}`
            );

            return null;

        }

        return user;

    }

    function getReturnPage() {

        const params = new URLSearchParams(
            window.location.search
        );

        const requestedPage = params.get("return");

        if (!requestedPage) {

            return "dashboard.html";

        }

        const allowedPages = [
            "dashboard.html",
            "online-services.html"
        ];

        const page = requestedPage.split("?")[0];

        if (!allowedPages.includes(page)) {

            return "dashboard.html";

        }

        return requestedPage;

    }

    // ==========================================
    // PUBLIC AUTHENTICATION FUNCTIONS
    // ==========================================

    return {

        register,

        login,

        loginDemo,

        logout,

        getCurrentUser,

        getSession,

        isAuthenticated,

        requireAuth,

        updateActivity,

        validatePassword,

        isPasswordValid,

        getReturnPage

    };

})();

window.DVSAuth = DVSAuth;


// ==========================================
// ACCOUNT PAGE INTERACTIONS
// ==========================================

document.addEventListener("DOMContentLoaded", function () {

    const get = id => document.getElementById(id);

    const currentPage = window.location.pathname
        .split("/")
        .pop() || "index.html";

    const protectedPages = [
        "dashboard.html",
        "online-services.html"
    ];

    // ==========================================
    // FEEDBACK MESSAGES
    // ==========================================

    function showFeedback(id, message, type = "danger") {

        const feedback = get(id);

        if (!feedback) return;

        feedback.className = `alert alert-${type}`;

        feedback.textContent = message;

        feedback.hidden = false;

    }

    function clearFeedback(id) {

        const feedback = get(id);

        if (!feedback) return;

        feedback.textContent = "";

        feedback.hidden = true;

    }

    // ==========================================
    // PASSWORD VISIBILITY
    // ==========================================

    function setupPasswordToggle(inputId, buttonId) {

        const input = get(inputId);

        const button = get(buttonId);

        if (!input || !button) return;

        button.addEventListener("click", function () {

            const isHidden = input.type === "password";

            input.type = isHidden
                ? "text"
                : "password";

            button.setAttribute(
                "aria-label",
                isHidden ? "Hide password" : "Show password"
            );

            button.setAttribute(
                "aria-pressed",
                String(isHidden)
            );

            const icon = button.querySelector("i");

            if (icon) {

                icon.className = isHidden
                    ? "bi bi-eye-slash"
                    : "bi bi-eye";

            }

        });

    }

    setupPasswordToggle(
        "login-password",
        "toggle-login-password"
    );

    setupPasswordToggle(
        "register-password",
        "toggle-register-password"
    );

    setupPasswordToggle(
        "register-confirm-password",
        "toggle-confirm-password"
    );

    // ==========================================
    // LOADING BUTTON STATE
    // ==========================================

    function setLoading(button, loading, message) {

        if (!button) return;

        if (loading) {

            button.dataset.originalContent =
                button.innerHTML;

            button.disabled = true;

            button.replaceChildren();

            const spinner = document.createElement("span");

            spinner.className =
                "spinner-border spinner-border-sm me-2";

            spinner.setAttribute("aria-hidden", "true");

            button.append(
                spinner,
                document.createTextNode(message)
            );

        } else {

            button.disabled = false;

            if (button.dataset.originalContent) {

                button.innerHTML =
                    button.dataset.originalContent;

                delete button.dataset.originalContent;

            }

        }

    }

    // ==========================================
    // LOGIN PAGE
    // ==========================================

    const loginForm = get("login-form");

    if (loginForm) {

        const params = new URLSearchParams(
            window.location.search
        );

        const status = params.get("status");

        if (status === "logged-out") {

            showFeedback(
                "login-feedback",
                "You have been successfully signed out.",
                "success"
            );

        }

        if (status === "required") {

            showFeedback(
                "login-feedback",
                "Please sign in to access your My DVS account.",
                "info"
            );

        }

        if (status === "expired") {

            showFeedback(
                "login-feedback",
                "Your session has expired due to inactivity. Please sign in again.",
                "warning"
            );

        }

        const loginButton = get("login-submit");

        const demoButton = get("demo-login");

        loginForm.addEventListener(
            "submit",
            async function (event) {

                event.preventDefault();

                clearFeedback("login-feedback");

                const email = get("login-email").value;

                const password = get("login-password").value;

                setLoading(
                    loginButton,
                    true,
                    "Signing in..."
                );

                if (demoButton) {
                    demoButton.disabled = true;
                }

                try {

                    await DVSAuth.login(email, password);

                    window.location.href =
                        DVSAuth.getReturnPage();

                } catch (error) {

                    showFeedback(
                        "login-feedback",
                        error.message ||
                        "Unable to sign in. Please try again."
                    );

                    get("login-password").focus();

                } finally {

                    setLoading(loginButton, false);

                    if (demoButton) {
                        demoButton.disabled = false;
                    }

                }

            }
        );

        // Quick demo login.

        if (demoButton) {

            demoButton.addEventListener(
                "click",
                function () {

                    clearFeedback("login-feedback");

                    try {

                        DVSAuth.loginDemo();

                        window.location.href =
                            DVSAuth.getReturnPage();

                    } catch (error) {

                        showFeedback(
                            "login-feedback",
                            "Demo access is unavailable. Please enable browser storage."
                        );

                    }

                }
            );

        }

    }

    // ==========================================
    // REGISTRATION PAGE
    // ==========================================

    const registerForm = get("register-form");

    if (registerForm) {

        const passwordInput = get("register-password");

        const confirmInput = get(
            "register-confirm-password"
        );

        const registerButton = get("register-submit");

        // Update password requirement indicators.

        function updatePasswordRequirements() {

            const requirements =
                DVSAuth.validatePassword(
                    passwordInput.value
                );

            Object.entries(requirements).forEach(
                ([name, valid]) => {

                    const item = get(`password-${name}`);

                    if (!item) return;

                    item.classList.toggle(
                        "text-success",
                        valid
                    );

                    const icon = item.querySelector("i");

                    if (icon) {

                        icon.className = valid

                            ? "bi bi-check-circle-fill me-2"

                            : "bi bi-circle me-2";

                    }

                }
            );

        }

        // Verify matching passwords.

        function updatePasswordMatch() {

            const feedback = get(
                "password-match-feedback"
            );

            if (!feedback) return;

            if (!confirmInput.value) {

                feedback.className = "form-text";

                feedback.textContent =
                    "Both passwords must match.";

                confirmInput.classList.remove(
                    "is-valid",
                    "is-invalid"
                );

                confirmInput.setCustomValidity("");

                return;

            }

            const matches =
                passwordInput.value === confirmInput.value;

            feedback.className = matches

                ? "form-text text-success"

                : "form-text text-danger";

            feedback.textContent = matches

                ? "Passwords match."

                : "Passwords do not match.";

            confirmInput.classList.toggle(
                "is-valid",
                matches
            );

            confirmInput.classList.toggle(
                "is-invalid",
                !matches
            );

            confirmInput.setCustomValidity(
                matches ? "" : "Passwords must match."
            );

        }

        passwordInput.addEventListener(
            "input",
            function () {

                updatePasswordRequirements();

                updatePasswordMatch();

            }
        );

        confirmInput.addEventListener(
            "input",
            updatePasswordMatch
        );

        updatePasswordRequirements();

        updatePasswordMatch();

        // Registration submission.

        registerForm.addEventListener(
            "submit",
            async function (event) {

                event.preventDefault();

                clearFeedback("register-feedback");

                const account = {

                    firstName:
                        get("register-first-name").value,

                    lastName:
                        get("register-last-name").value,

                    email:
                        get("register-email").value,

                    password:
                        passwordInput.value,

                    confirmPassword:
                        confirmInput.value,

                    consent:
                        get("register-consent").checked

                };

                setLoading(
                    registerButton,
                    true,
                    "Creating account..."
                );

                try {

                    await DVSAuth.register(account);

                    window.location.href =
                        "dashboard.html?status=registered";

                } catch (error) {

                    showFeedback(
                        "register-feedback",
                        error.message ||
                        "Unable to create your account."
                    );

                    get("register-feedback")
                        .scrollIntoView({
                            block: "center"
                        });

                } finally {

                    setLoading(registerButton, false);

                }

            }
        );

    }

    // ==========================================
    // PROTECTED PAGES
    // ==========================================

    if (protectedPages.includes(currentPage)) {

        const user = DVSAuth.requireAuth();

        if (!user) return;

    }

    // ==========================================
    // DISPLAY ACCOUNT INFORMATION
    // ==========================================

    function updateAccountInformation() {

        const user = DVSAuth.getCurrentUser();

        if (!user) return;

        document.querySelectorAll(
            "[data-user-first-name]"
        ).forEach(element => {

            element.textContent = user.firstName;

        });

        document.querySelectorAll(
            "[data-user-full-name]"
        ).forEach(element => {

            element.textContent =
                `${user.firstName} ${user.lastName}`;

        });

        document.querySelectorAll(
            "[data-user-email]"
        ).forEach(element => {

            element.textContent = user.email;

        });

        document.querySelectorAll(
            "[data-user-account-type]"
        ).forEach(element => {

            element.textContent = user.isDemo

                ? "Quick demo account"

                : "Registered demo account";

        });

        document.querySelectorAll(
            "[data-user-initials]"
        ).forEach(element => {

            element.textContent =

                (
                    user.firstName.charAt(0) +
                    user.lastName.charAt(0)
                ).toUpperCase();

        });

        document.querySelectorAll(
            "[data-user-created]"
        ).forEach(element => {

            const date = new Date(user.createdAt);

            element.textContent =
                Number.isNaN(date.getTime())

                    ? "Not available"

                    : date.toLocaleDateString(
                        "en-US",
                        {
                            year: "numeric",
                            month: "long",
                            day: "numeric"
                        }
                    );

        });

    }

    updateAccountInformation();

    // ==========================================
    // ACCOUNT NAVIGATION
    // ==========================================

    function updateAccountNavigation() {

        const user = DVSAuth.getCurrentUser();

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

                    ? "My account"

                    : "Sign in";

            }

        });

        document.querySelectorAll(
            "[data-auth-only]"
        ).forEach(element => {

            element.hidden = !user;

        });

        document.querySelectorAll(
            "[data-guest-only]"
        ).forEach(element => {

            element.hidden = Boolean(user);

        });

    }

    updateAccountNavigation();

    // ==========================================
    // LOGOUT BUTTONS
    // ==========================================

    document.addEventListener(
        "click",
        function (event) {

            const logoutButton = event.target.closest(
                "[data-logout], #logout-button"
            );

            if (!logoutButton) return;

            event.preventDefault();

            DVSAuth.logout();

        }
    );

    // ==========================================
    // SESSION TIMEOUT
    // ==========================================

    let lastActivityUpdate = 0;

    function recordActivity() {

        if (!DVSAuth.isAuthenticated()) return;

        const now = Date.now();

        if (now - lastActivityUpdate < 1000) {

            return;

        }

        lastActivityUpdate = now;

        try {

            DVSAuth.updateActivity();

        } catch (error) {

            console.warn(
                "Unable to update demonstration session."
            );

        }

    }

    ["click", "keydown", "touchstart", "scroll"]
        .forEach(eventName => {

            document.addEventListener(
                eventName,
                recordActivity,
                { passive: true }
            );

        });

    function checkSession() {

        if (
            protectedPages.includes(currentPage) &&
            !DVSAuth.isAuthenticated()
        ) {

            DVSAuth.logout(false);

            window.location.replace(
                `login.html?status=expired&return=${encodeURIComponent(currentPage + window.location.search)}`
            );

        }

    }

    if (protectedPages.includes(currentPage)) {

        setInterval(checkSession, 15000);

        window.addEventListener(
            "pageshow",
            checkSession
        );

        document.addEventListener(
            "visibilitychange",
            function () {

                if (!document.hidden) {

                    checkSession();

                }

            }
        );

    }

});
