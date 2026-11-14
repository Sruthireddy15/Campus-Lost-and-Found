/* ==========================================================
   dashboard.js | Student and Admin Dashboard
   Campus Lost and Found Portal
========================================================== */

document.addEventListener("DOMContentLoaded", async () => {
    "use strict";

    const $ = (selector) => document.querySelector(selector);

    if (!window.API) {
        console.error("api.js is not loaded.");
        return;
    }

    API.initNav();

    const user = API.currentUser();
    const message = $("#dashboardMessage");

    // Check login
    if (!user) {
        window.location.href = "auth.html?next=dashboard.html";
        return;
    }

    // Display user information
    if ($("#userName")) {
        $("#userName").textContent = user.name || "Student";
    }

    if ($("#userEmail")) {
        $("#userEmail").textContent = user.email || "";
    }

    // Logout
    $("#logoutButton")?.addEventListener("click", () => {
        API.logout();
    });

    // Handle API array responses
    function getArray(data) {
        if (Array.isArray(data)) return data;
        if (Array.isArray(data?.items)) return data.items;
        if (Array.isArray(data?.claims)) return data.claims;

        return [];
    }

    // Safely display text
    function safe(value) {
        return API.esc(value ?? "-");
    }

    // Format dates
    function date(value) {
        return value ? API.fmtDate(value) : "-";
    }

    // Load all items
    async function loadItems() {
        return API.request("/items");
    }

    // Load only the logged-in student's items
    async function loadMyItems() {
        return API.request("/items/my-items");
    }

    // Load claims submitted by the logged-in student
    async function loadMyClaims() {
        return API.request("/claims/my-claims");
    }

    // Load claims received for items reported by this student
    async function loadReceivedClaims() {
        return API.request("/claims/received");
    }


    // ==============================
    // STUDENT DASHBOARD
    // ==============================

    async function studentDashboard() {

        $("#studentDashboard").hidden = false;
        $("#adminDashboard").hidden = true;

        const [itemsData, claimsData] = await Promise.all([
            loadMyItems(),
            loadMyClaims()
        ]);

        const items = getArray(itemsData);
        const claims = getArray(claimsData);

        // Load received claims separately
        let receivedClaims = [];
        let receivedClaimsError = "";

        try {
            const receivedData = await loadReceivedClaims();
            receivedClaims = getArray(receivedData);

        } catch (error) {
            console.error("Unable to load received claims:", error);

            receivedClaimsError =
                error.message || "Unable to load received claims.";
        }

        // Student statistics
        $("#myReportsCount").textContent = items.length;
        $("#myClaimsCount").textContent = claims.length;

        const pendingClaims = claims.filter(
            claim => claim.status === "Pending"
        );

        $("#pendingClaimsCount").textContent =
            pendingClaims.length;


        // My reported items table
        const reportsTable = $("#myReportsTable");

        if (reportsTable) {

            if (items.length === 0) {

                reportsTable.innerHTML = `
                    <tr>
                        <td colspan="4">
                            You have not reported any items yet.
                        </td>
                    </tr>
                `;

            } else {

                reportsTable.innerHTML = items.map(item => `
                    <tr>
                        <td>${safe(item.itemName)}</td>
                        <td>${safe(item.itemType)}</td>
                        <td>${safe(date(item.date))}</td>
                        <td>${safe(item.status || "Reported")}</td>
                    </tr>
                `).join("");

            }
        }


        // My submitted claims table
        const claimsTable = $("#myClaimsTable");

        if (claimsTable) {

            if (claims.length === 0) {

                claimsTable.innerHTML = `
                    <tr>
                        <td colspan="3">
                            You have not submitted any claims.
                        </td>
                    </tr>
                `;

            } else {

                claimsTable.innerHTML = claims.map(claim => {

                    const item = claim.item || {};

                    return `
                        <tr>
                            <td>${safe(item.itemName)}</td>
                            <td>${safe(date(claim.createdAt))}</td>
                            <td>${safe(claim.status)}</td>
                        </tr>
                    `;

                }).join("");

            }
        }


        // Claims received table
        renderReceivedClaims(receivedClaims, receivedClaimsError);

        if (receivedClaimsError) {

            API.setMessage(
                message,
                `Your reports and submitted claims loaded, but received claims could not load: ${receivedClaimsError}`,
                "error"
            );

        } else {

            API.setMessage(
                message,
                "Student dashboard loaded successfully.",
                "success"
            );

        }
    }


    // ==============================
    // DISPLAY CLAIMS RECEIVED BY FINDER
    // ==============================

    function renderReceivedClaims(claims, errorMessage = "") {

        const table = $("#receivedClaimsTable");

        if (!table) return;

        if (errorMessage) {

            table.innerHTML = `
                <tr>
                    <td colspan="6">
                        Unable to load claims: ${safe(errorMessage)}
                    </td>
                </tr>
            `;

            return;
        }

        if (claims.length === 0) {

            table.innerHTML = `
                <tr>
                    <td colspan="6">
                        No students have claimed your found items yet.
                    </td>
                </tr>
            `;

            return;
        }

        table.innerHTML = claims.map(claim => {

            const item = claim.item || {};
            const claimant = claim.claimant || {};
            const status = claim.status || "Pending";

            const action = status === "Pending"

                ? `
                    <button
                        type="button"
                        class="admin-btn approve-btn"
                        data-claim-id="${safe(claim._id)}"
                        data-claim-status="Approved">
                        Approve
                    </button>

                    <button
                        type="button"
                        class="admin-btn reject-btn"
                        data-claim-id="${safe(claim._id)}"
                        data-claim-status="Rejected">
                        Reject
                    </button>
                `

                : safe(status);

            return `
                <tr>

                    <td>${safe(item.itemName)}</td>

                    <td>
                        ${safe(claimant.name || "Student")}
                        <br>
                        <small>${safe(claimant.email || "")}</small>
                    </td>

                    <td>${safe(claim.message)}</td>

                    <td>${safe(date(claim.createdAt))}</td>

                    <td>${safe(status)}</td>

                    <td>${action}</td>

                </tr>
            `;

        }).join("");
    }


    // ==============================
    // FINDER APPROVES OR REJECTS CLAIM
    // ==============================

    $("#receivedClaimsTable")?.addEventListener("click", async event => {

        const button = event.target.closest(
            "button[data-claim-id][data-claim-status]"
        );

        if (!button) return;

        const claimId = button.dataset.claimId;
        const status = button.dataset.claimStatus;

        const confirmationMessage = status === "Approved"

            ? "Approve this claim? Only approve after verifying ownership."

            : "Reject this claim? Make sure you have checked the ownership details.";

        if (!window.confirm(confirmationMessage)) return;

        try {

            button.disabled = true;

            await API.request(`/claims/${claimId}/status`, {

                method: "PUT",

                body: JSON.stringify({ status })

            });

            API.setMessage(
                message,
                `Claim ${status.toLowerCase()} successfully.`,
                "success"
            );

            // Refresh student dashboard
            await studentDashboard();

        } catch (error) {

            console.error("Claim review error:", error);

            button.disabled = false;

            API.setMessage(
                message,
                error.message || "Unable to update this claim.",
                "error"
            );

        }

    });


    // ==============================
    // ADMIN DASHBOARD
    // ==============================

    async function adminDashboard() {

        $("#studentDashboard").hidden = true;
        $("#adminDashboard").hidden = false;

        const [itemsData, claimsData] = await Promise.all([

            loadItems(),

            API.request("/claims/all")

        ]);

        const items = getArray(itemsData);
        const claims = getArray(claimsData);

        const lostItems = items.filter(
            item => item.itemType?.toLowerCase() === "lost"
        );

        const foundItems = items.filter(
            item => item.itemType?.toLowerCase() === "found"
        );

        const pendingClaims = claims.filter(
            claim => claim.status === "Pending"
        );


        // Admin statistics
        $("#totalItemsCount").textContent = items.length;

        $("#lostItemsCount").textContent = lostItems.length;

        $("#foundItemsCount").textContent = foundItems.length;

        $("#adminPendingClaimsCount").textContent =
            pendingClaims.length;


        // Admin items table
        const itemsTable = $("#adminItemsTable");

        if (itemsTable) {

            if (items.length === 0) {

                itemsTable.innerHTML = `
                    <tr>
                        <td colspan="5">
                            No items reported yet.
                        </td>
                    </tr>
                `;

            } else {

                itemsTable.innerHTML = items.map(item => `

                    <tr>
                        <td>${safe(item.itemName)}</td>
                        <td>${safe(item.itemType)}</td>
                        <td>${safe(item.location)}</td>
                        <td>${safe(item.status || "Reported")}</td>
                        <td>—</td>
                    </tr>

                `).join("");

            }
        }

        // Admin monitors claims
        renderAdminClaims(claims);

        API.setMessage(
            message,
            "Admin dashboard loaded successfully.",
            "success"
        );
    }


    // ==============================
    // DISPLAY CLAIMS FOR ADMIN
    // ==============================

    function renderAdminClaims(claims) {

        const table = $("#adminClaimsTable");

        if (!table) return;

        if (claims.length === 0) {

            table.innerHTML = `
                <tr>
                    <td colspan="5">
                        No claims submitted yet.
                    </td>
                </tr>
            `;

            return;
        }

        table.innerHTML = claims.map(claim => {

            const item = claim.item || {};
            const claimant = claim.claimant || {};

            return `

                <tr>

                    <td>${safe(item.itemName)}</td>

                    <td>
                        ${safe(claimant.name || "Student")}
                        <br>
                        <small>${safe(claimant.email || "")}</small>
                    </td>

                    <td>${safe(date(claim.createdAt))}</td>

                    <td>${safe(claim.status)}</td>

                    <td>
                        ${claim.status === "Pending"
                            ? "Awaiting finder review"
                            : "Reviewed"}
                    </td>

                </tr>

            `;

        }).join("");
    }


    // ==============================
    // LOAD DASHBOARD BASED ON ROLE
    // ==============================

    try {

        if (user.role === "admin") {

            await adminDashboard();

        } else {

            await studentDashboard();

        }

    } catch (error) {

        console.error("Dashboard error:", error);

        API.setMessage(
            message,
            error.message || "Unable to load dashboard.",
            "error"
        );

    }

});