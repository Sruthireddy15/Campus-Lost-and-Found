/* =========================================
   api.js - Common API connection
   Campus Lost and Found Portal
========================================= */

const API_BASE_URL = "https://campus-lost-and-found-sk2u.onrender.com/api";

const API = {

    // Store logged-in user information
    currentUser() {
        const user = localStorage.getItem("user");
        return user ? JSON.parse(user) : null;
    },

    // Get login token
    getToken() {
        return localStorage.getItem("token");
    },

    // Save login information
    saveLogin(token, user) {
        localStorage.setItem("token", token);
        localStorage.setItem("user", JSON.stringify(user));
    },

    // Logout
    logout() {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        window.location.href = "auth.html";
    },

    // Common request function (supports JSON and FormData)
    async request(endpoint, options = {}) {

        const headers = {
            ...options.headers
        };

        const token = this.getToken();

        if (token) {
            headers.Authorization = `Bearer ${token}`;
        }

        // Set JSON content type only for non-FormData requests
        if (!(options.body instanceof FormData)) {
            headers["Content-Type"] = "application/json";
        }

        const response = await fetch(
            `${API_BASE_URL}${endpoint}`,
            {
                ...options,
                headers
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Something went wrong");
        }

        return data;
    },

    // Register user
    register(userData) {
        return this.request("/auth/register", {
            method: "POST",
            body: JSON.stringify(userData)
        });
    },

    // Login user
    login(userData) {
        return this.request("/auth/login", {
            method: "POST",
            body: JSON.stringify(userData)
        });
    },

    // Get all items
    async loadItems() {
        const data = await this.request("/items");

        const items = Array.isArray(data) ? data : data.items || [];

        this.items = items.map(item => ({
            id: item._id,
            name: item.itemName,
            type: item.itemType.toLowerCase(),
            category: item.category,
            description: item.description || "",
            location: item.location,
            date: item.date,
            image: item.image || "",
            status: "active"
        }));

        return this.items;
    },

    // Get cached items
    getItems() {
        return this.items || [];
    },

    // Submit a claim
    addClaim(itemId, message) {
        return this.request("/claims", {
            method: "POST",
            body: JSON.stringify({
                itemId,
                message
            })
        });
    },

    // Show messages
    setMessage(element, message, type = "success") {
        if (!element) return;

        element.textContent = message;
        element.className = `message ${type}`;
    },

    // Escape HTML
    esc(value) {
        return String(value ?? "").replace(/[&<>"']/g, char => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        })[char]);
    },

    // Format date
    fmtDate(date) {
        if (!date) return "";

        return new Date(date).toLocaleDateString("en-IN");
    },

    // Category names
    CATEGORIES: {
        electronics: "Electronics",
        "id-cards": "ID Cards",
        books: "Books",
        bags: "Bags",
        accessories: "Accessories",
        clothing: "Clothing",
        other: "Other"
    },

    CATEGORY_ICONS: {
        electronics: "💻",
        "id-cards": "🪪",
        books: "📚",
        bags: "🎒",
        accessories: "⌚",
        clothing: "👕",
        other: "📦"
    },

    // Campus locations
    LOCATIONS: {
        library: "Library",
        classroom: "Classroom",
        cafeteria: "Cafeteria",
        auditorium: "Auditorium",
        playground: "Playground",
        parking: "Parking Area",
        hostel: "Hostel",
        other: "Other"
    },

    // Navigation helper
    initNav() {
        const user = this.currentUser();

        const loginLinks = document.querySelectorAll(".login-link");
        const logoutButtons = document.querySelectorAll(".logout-button");

        loginLinks.forEach(link => {
            link.style.display = user ? "none" : "";
        });

        logoutButtons.forEach(button => {
            button.addEventListener("click", () => this.logout());
        });
    },

    // Custom text input modal
    askText(title, message, buttonText) {

        return new Promise((resolve) => {

            const overlay = document.createElement("div");

            overlay.style.cssText = `
                position: fixed;
                inset: 0;
                background: rgba(0,0,0,0.65);
                display: flex;
                justify-content: center;
                align-items: center;
                z-index: 99999;
                padding: 20px;
            `;

            overlay.innerHTML = `
                <div style="
                    background: white;
                    padding: 28px;
                    border-radius: 18px;
                    width: 100%;
                    max-width: 420px;
                    font-family: Arial, sans-serif;
                ">

                    <h2 style="margin-top:0">
                        ${this.esc(title)}
                    </h2>

                    <p>${this.esc(message)}</p>

                    <textarea
                        id="claimInput"
                        placeholder="Enter your ownership details..."
                        style="
                            width:100%;
                            height:110px;
                            padding:12px;
                            box-sizing:border-box;
                            border:1px solid #ccc;
                            border-radius:10px;
                            resize:vertical;
                        "
                    ></textarea>

                    <div style="
                        display:flex;
                        justify-content:flex-end;
                        gap:10px;
                        margin-top:18px;
                    ">

                        <button id="cancelClaim"
                            style="padding:10px 18px; cursor:pointer;">
                            Cancel
                        </button>

                        <button id="submitClaim"
                            style="
                                padding:10px 18px;
                                background:#ffc928;
                                border:1px solid #172c52;
                                border-radius:8px;
                                cursor:pointer;
                            ">
                            ${this.esc(buttonText || "Submit")}
                        </button>

                    </div>

                </div>
            `;

            document.body.appendChild(overlay);

            const textarea = overlay.querySelector("#claimInput");

            textarea.focus();

            overlay.querySelector("#cancelClaim").onclick = () => {
                overlay.remove();
                resolve(null);
            };

            overlay.querySelector("#submitClaim").onclick = () => {
                const value = textarea.value;
                overlay.remove();
                resolve(value);
            };

        });

    }

};

// Make API available to other JavaScript files
window.API = API;