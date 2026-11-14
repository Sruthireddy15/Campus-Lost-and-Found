/* ==========================================================
   report.js | Lost and Found Report
   Campus Lost and Found Portal
========================================================== */

document.addEventListener("DOMContentLoaded", () => {
    "use strict";

    const $ = (selector) => document.querySelector(selector);

    const reportForm = $("#reportForm");
    const reportMessage = $("#reportMessage");

    if (!window.API) {
        console.error("api.js is not loaded.");
        return;
    }

    API.initNav();

    // Check whether the user is logged in
    const user = API.currentUser();

    if (!user) {
        API.setMessage(
            reportMessage,
            "Please log in before submitting a report.",
            "error"
        );

        if (reportForm) {
            reportForm.querySelectorAll("input, select, textarea, button")
                .forEach(element => element.disabled = true);
        }

        setTimeout(() => {
            window.location.href = "auth.html?next=report.html";
        }, 1500);

        return;
    }

    // Submit report
    if (reportForm) {

        reportForm.addEventListener("submit", async (event) => {

            event.preventDefault();

            const itemType = $("#itemType")?.value;
            const itemName = $("#itemName")?.value.trim();
            const category = $("#itemCategory")?.value;
            const description = $("#itemDescription")?.value.trim();
            const location = $("#itemLocation")?.value;
            const date = $("#itemDate")?.value;
            const image = $("#itemImage")?.value.trim() || "";

            const additionalDetails =
                $("#additionalDetails")?.value.trim() || "";

            // Validate fields
            if (
                !itemType ||
                !itemName ||
                !category ||
                !description ||
                !location ||
                !date
            ) {
                API.setMessage(
                    reportMessage,
                    "Please fill in all required fields.",
                    "error"
                );
                return;
            }

            // Combine description and additional details
            const finalDescription = additionalDetails
                ? `${description}\nAdditional details: ${additionalDetails}`
                : description;

            // Prepare report data
            const reportData = {
                itemName: itemName,
                category: category,
                description: finalDescription,
                location: location,
                date: date,
                itemType: itemType === "lost" ? "Lost" : "Found",
                image: image
            };

            try {

                API.setMessage(
                    reportMessage,
                    "Submitting your report...",
                    "success"
                );

                const result = await API.request("/items", {
                    method: "POST",
                    body: JSON.stringify(reportData)
                });

                API.setMessage(
                    reportMessage,
                    result.message || "Your report was submitted successfully!",
                    "success"
                );

                reportForm.reset();

                // Redirect to homepage
                setTimeout(() => {
                    window.location.href = "index.html";
                }, 1800);

            } catch (error) {

                API.setMessage(
                    reportMessage,
                    error.message,
                    "error"
                );

            }

        });

    }

});