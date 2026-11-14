/* =========================================
   ADMIN DASHBOARD
   Campus Lost & Found Portal
========================================= */

document.addEventListener("DOMContentLoaded", () => {

    const API = window.API;

    const itemsTable = document.getElementById("adminItemsTable");
    const claimsTable = document.getElementById("adminClaimsTable");

    const itemsMessage = document.getElementById("itemsMessage");
    const claimsMessage = document.getElementById("claimsMessage");

    let allItems = [];
    let allClaims = [];

    // Check login
    if (!API.getToken()) {
        alert("Please login first.");
        window.location.href = "auth.html";
        return;
    }

    // Logout
    const logoutBtn = document.getElementById("logoutBtn");

    if (logoutBtn) {
        logoutBtn.addEventListener("click", () => {
            API.logout();
        });
    }

    // HTML safety
    function escapeHTML(value) {
        return String(value ?? "").replace(/[&<>"']/g, char => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        })[char]);
    }

    // Date formatting
    function formatDate(date) {
        if (!date) return "N/A";

        return new Date(date).toLocaleDateString("en-IN");
    }

    // Show message
    function showMessage(element, message, type = "") {
        if (!element) return;

        element.textContent = message;
        element.className = `message ${type}`;
    }

    // Load all items
    async function loadItems() {

        try {
            showMessage(itemsMessage, "Loading items...");

            const data = await API.request("/items");

            allItems = Array.isArray(data)
                ? data
                : data.items || [];

            displayItems();
            updateStatistics();

            showMessage(itemsMessage, `${allItems.length} items loaded.`, "success");

        } catch (error) {

            console.error("Items Error:", error);

            showMessage(itemsMessage, error.message, "error");
        }
    }

    // Display items
    function displayItems() {

        if (!itemsTable) return;

        if (allItems.length === 0) {
            itemsTable.innerHTML = `
                <tr>
                    <td colspan="7">No items reported yet.</td>
                </tr>
            `;
            return;
        }

        itemsTable.innerHTML = allItems.map(item => {

            return `
                <tr>
                    <td>${escapeHTML(item.itemName)}</td>
                    <td>${escapeHTML(item.itemType)}</td>
                    <td>${escapeHTML(item.category)}</td>
                    <td>${escapeHTML(item.location)}</td>
                    <td>${formatDate(item.date)}</td>
                    <td>${escapeHTML(item.status || "Active")}</td>
                </tr>
            `;

        }).join("");
    }

    // Load all claims
    async function loadClaims() {

        try {
            showMessage(claimsMessage, "Loading claims...");

            const data = await API.request("/claims/all");

            allClaims = Array.isArray(data)
                ? data
                : data.claims || [];

            displayClaims();
            updateStatistics();

            showMessage(claimsMessage, `${allClaims.length} claims loaded.`, "success");

        } catch (error) {

            console.error("Claims Error:", error);

            showMessage(claimsMessage, error.message, "error");
        }
    }

    // Display claims
    function displayClaims() {

        if (!claimsTable) return;

        if (allClaims.length === 0) {
            claimsTable.innerHTML = `
                <tr>
                    <td colspan="6">No claims submitted yet.</td>
                </tr>
            `;
            return;
        }

        claimsTable.innerHTML = allClaims.map(claim => {

            const item = claim.itemId || claim.item || {};
            const user = claim.userId || claim.user || {};

            const status = claim.status || "Pending";

            return `
                <tr>
                    <td>${escapeHTML(item.itemName || "Unknown Item")}</td>

                    <td>${escapeHTML(user.fullName || user.name || "Student")}</td>

                    <td>${escapeHTML(claim.message || "No ownership details")}</td>

                    <td>
                        <span class="status-badge status-${escapeHTML(status.toLowerCase())}">
                            ${escapeHTML(status)}
                        </span>
                    </td>

                    <td>${formatDate(claim.createdAt || claim.date)}</td>

                    <td>
                        ${
                            status.toLowerCase() === "pending"
                            ? `
                                <button class="admin-btn approve-btn"
                                    data-id="${escapeHTML(claim._id)}"
                                    data-status="Approved">
                                    Approve
                                </button>

                                <button class="admin-btn reject-btn"
                                    data-id="${escapeHTML(claim._id)}"
                                    data-status="Rejected">
                                    Reject
                                </button>
                            `
                            : "Reviewed"
                        }
                    </td>
                </tr>
            `;

        }).join("");
    }

    // Approve or reject claim
    async function updateClaim(claimId, status) {

        const action = status === "Approved"
            ? "approve"
            : "reject";

        const confirmed = confirm(`Are you sure you want to ${action} this claim?`);

        if (!confirmed) return;

        try {

            await API.request(`/claims/${claimId}/status`, {
                method: "PUT",
                body: JSON.stringify({ status: status })
            });

            alert(`Claim ${status.toLowerCase()} successfully!`);

            await loadClaims();

        } catch (error) {

            console.error("Update Claim Error:", error);

            alert(error.message);
        }
    }

    // Button click handling
    if (claimsTable) {

        claimsTable.addEventListener("click", event => {

            const button = event.target.closest("button[data-id]");

            if (!button) return;

            const claimId = button.dataset.id;
            const status = button.dataset.status;

            updateClaim(claimId, status);
        });
    }

    // Update dashboard statistics
    function updateStatistics() {

        const totalItems = allItems.length;

        const lostItems = allItems.filter(item =>
            item.itemType?.toLowerCase() === "lost"
        ).length;

        const foundItems = allItems.filter(item =>
            item.itemType?.toLowerCase() === "found"
        ).length;

        const totalClaims = allClaims.length;

        const pendingClaims = allClaims.filter(claim =>
            claim.status?.toLowerCase() === "pending"
        ).length;

        document.getElementById("totalItems").textContent = totalItems;

        document.getElementById("lostItems").textContent = lostItems;

        document.getElementById("foundItems").textContent = foundItems;

        document.getElementById("totalClaims").textContent = totalClaims;

        document.getElementById("pendingClaims").textContent = pendingClaims;
    }

    // Initialize dashboard
    async function initializeDashboard() {

        await Promise.all([
            loadItems(),
            loadClaims()
        ]);

        console.log("Admin Dashboard Loaded");
        console.log("Items:", allItems);
        console.log("Claims:", allClaims);
    }

    initializeDashboard();

});