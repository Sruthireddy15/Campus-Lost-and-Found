/* ==========================================================
   auth.js | Login and Registration
   Campus Lost and Found Portal
========================================================== */

document.addEventListener("DOMContentLoaded", () => {
    "use strict";

    const $ = (selector) => document.querySelector(selector);

    const loginForm = $("#loginForm");
    const registerForm = $("#registerForm");

    const loginMessage = $("#loginMessage");
    const registerMessage = $("#registerMessage");

    // Check API connection
    if (!window.API) {
        console.error("api.js is not loaded.");
        return;
    }

    // Switch between Login and Register forms
    const loginTab = $("#loginTab");
    const registerTab = $("#registerTab");

    function showLogin() {
        if (loginForm) loginForm.style.display = "block";
        if (registerForm) registerForm.style.display = "none";

        loginTab?.classList.add("active");
        registerTab?.classList.remove("active");
    }

    function showRegister() {
        if (loginForm) loginForm.style.display = "none";
        if (registerForm) registerForm.style.display = "block";

        registerTab?.classList.add("active");
        loginTab?.classList.remove("active");
    }

    loginTab?.addEventListener("click", showLogin);
    registerTab?.addEventListener("click", showRegister);

    // Login form
    if (loginForm) {

        loginForm.addEventListener("submit", async (event) => {

            event.preventDefault();

            const email = $("#loginEmail").value.trim();
            const password = $("#loginPassword").value;

            if (!email || !password) {
                API.setMessage(
                    loginMessage,
                    "Please enter your email and password.",
                    "error"
                );
                return;
            }

            try {

                API.setMessage(
                    loginMessage,
                    "Logging in...",
                    "success"
                );

                const result = await API.login({
                    email,
                    password
                });

                // Save token and user information
                API.saveLogin(result.token, result.user);

                API.setMessage(
                    loginMessage,
                    "Login successful!",
                    "success"
                );

                // Redirect to requested page or dashboard
                const nextPage =
                    new URLSearchParams(window.location.search)
                        .get("next");

                setTimeout(() => {

                    window.location.href =
                        nextPage || "dashboard.html";

                }, 800);

            } catch (error) {

                API.setMessage(
                    loginMessage,
                    error.message,
                    "error"
                );

            }

        });

    }

    // Registration form
    if (registerForm) {

        registerForm.addEventListener("submit", async (event) => {

            event.preventDefault();

            const name = $("#registerName").value.trim();
            const email = $("#registerEmail").value.trim();
            const password = $("#registerPassword").value;
            const confirmPassword = $("#confirmPassword").value;

            if (!name || !email || !password || !confirmPassword) {

                API.setMessage(
                    registerMessage,
                    "Please fill in all the fields.",
                    "error"
                );

                return;
            }

            if (password.length < 8) {

                API.setMessage(
                    registerMessage,
                    "Password must contain at least 8 characters.",
                    "error"
                );

                return;
            }

            if (password !== confirmPassword) {

                API.setMessage(
                    registerMessage,
                    "Passwords do not match.",
                    "error"
                );

                return;
            }

            try {

                API.setMessage(
                    registerMessage,
                    "Creating your account...",
                    "success"
                );

                const result = await API.register({
                    name,
                    email,
                    password
                });

                API.setMessage(
                    registerMessage,
                    result.message || "Registration successful! Please log in.",
                    "success"
                );

                registerForm.reset();

                // Switch to login after registration
                setTimeout(() => {

                    showLogin();

                    if ($("#loginEmail")) {
                        $("#loginEmail").value = email;
                    }

                }, 1200);

            } catch (error) {

                API.setMessage(
                    registerMessage,
                    error.message,
                    "error"
                );

            }

        });

    }

    // Update navigation
    API.initNav();

});