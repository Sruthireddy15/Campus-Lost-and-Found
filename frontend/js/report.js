/* ==========================================================
   report.js | Lost and Found Report
   Campus Lost and Found Portal
========================================================== */

document.addEventListener("DOMContentLoaded", () => {
    "use strict";

    const $ = (selector) => document.querySelector(selector);

    const reportForm = $("#reportForm");
    const reportMessage = $("#reportMessage");

    const imageInput = $("#itemImageFile");
    const imagePreview = $("#imagePreview");
    const previewContainer = $("#imagePreviewContainer");
    const removeImage = $("#removeImage");

    let selectedImageURL = null;

    if (!window.API) {
        console.error("api.js is not loaded.");
        return;
    }

    API.initNav();

    /* ======================================================
       IMAGE PREVIEW
    ====================================================== */

    imageInput?.addEventListener("change", function () {

        const file = this.files[0];

        if (!file) return;

        const allowedTypes = [
            "image/jpeg",
            "image/png",
            "image/webp"
        ];

        if (!allowedTypes.includes(file.type)) {

            API.setMessage(
                reportMessage,
                "Please select a JPG, PNG or WEBP image.",
                "error"
            );

            this.value = "";
            return;
        }

        if (file.size > 5 * 1024 * 1024) {

            API.setMessage(
                reportMessage,
                "Image size must be less than 5 MB.",
                "error"
            );

            this.value = "";
            return;
        }

        if (selectedImageURL) {
            URL.revokeObjectURL(selectedImageURL);
        }

        selectedImageURL = URL.createObjectURL(file);

        if (imagePreview && previewContainer) {
            imagePreview.src = selectedImageURL;
            previewContainer.style.display = "block";
        }

        API.setMessage(
            reportMessage,
            "Image selected successfully. Preview is ready.",
            "success"
        );

    });

    /* ======================================================
       REMOVE SELECTED IMAGE
    ====================================================== */

    removeImage?.addEventListener("click", () => {

        if (imageInput) {
            imageInput.value = "";
        }

        if (selectedImageURL) {
            URL.revokeObjectURL(selectedImageURL);
            selectedImageURL = null;
        }

        if (imagePreview) {
            imagePreview.src = "";
        }

        if (previewContainer) {
            previewContainer.style.display = "none";
        }

        API.setMessage(
            reportMessage,
            "Selected image removed.",
            "success"
        );

    });

    /* ======================================================
       CHECK LOGIN
    ====================================================== */

    const user = API.currentUser();

    if (!user) {

        API.setMessage(
            reportMessage,
            "Please log in before submitting a report.",
            "error"
        );

        if (reportForm) {
            reportForm.querySelectorAll(
                "input, select, textarea, button"
            ).forEach(element => {
                element.disabled = true;
            });
        }

        setTimeout(() => {
            window.location.href = "auth.html?next=report.html";
        }, 1500);

        return;
    }

    /* ======================================================
       SUBMIT REPORT
    ====================================================== */

    reportForm?.addEventListener("submit", async (event) => {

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

        /* ----- Validate required fields ----- */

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

        /* ----- Check selected file ----- */

        if (imageInput?.files.length > 0 && !image) {

            API.setMessage(
                reportMessage,
                "Image preview works, but file storage is not connected yet. Please paste an image URL or remove the selected image.",
                "error"
            );

            return;
        }

        /* ----- Combine descriptions ----- */

        const finalDescription = additionalDetails
            ? `${description}\nAdditional details: ${additionalDetails}`
            : description;

        /* ----- Prepare report data ----- */

        const reportData = {

            itemName: itemName,

            category: category,

            description: finalDescription,

            location: location,

            date: date,

            itemType: itemType === "lost" ? "Lost" : "Found",

            image: image

        };

        /* ----- Send report to backend ----- */

        try {

            const submitButton = reportForm.querySelector(
                'button[type="submit"]'
            );

            if (submitButton) {
                submitButton.disabled = true;
                submitButton.textContent = "Submitting...";
            }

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

            if (selectedImageURL) {
                URL.revokeObjectURL(selectedImageURL);
                selectedImageURL = null;
            }

            if (imagePreview) {
                imagePreview.src = "";
            }

            if (previewContainer) {
                previewContainer.style.display = "none";
            }

            setTimeout(() => {
                window.location.href = "index.html";
            }, 1800);

        } catch (error) {

            console.error("REPORT SUBMISSION ERROR:", error);

            API.setMessage(
                reportMessage,
                error.message || "Unable to submit your report.",
                "error"
            );

        } finally {

            const submitButton = reportForm.querySelector(
                'button[type="submit"]'
            );

            if (submitButton) {
                submitButton.disabled = false;
                submitButton.textContent = "Submit Report →";
            }

        }

    });

});