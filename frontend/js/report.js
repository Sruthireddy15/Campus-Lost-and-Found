/* ==========================================================
   report.js | Lost and Found Report
   Campus Lost and Found Portal
   Cloudinary Image Upload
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

    // Image selection elements
    const openImageOptions = $("#openImageOptions");
    const imageOptions = $("#imageOptions");
    const takePhoto = $("#takePhoto");
    const chooseGallery = $("#chooseGallery");

    let selectedImageURL = null;

    if (!window.API) {
        console.error("api.js is not loaded.");
        return;
    }

    API.initNav();

    /* ======================================================
       IMAGE SELECTION MENU
    ====================================================== */

    // Open or close image selection menu
    openImageOptions?.addEventListener("click", () => {

        imageOptions.style.display =
            imageOptions.style.display === "none"
                ? "block"
                : "none";

    });

    // Take a live photo
    takePhoto?.addEventListener("click", () => {

        imageOptions.style.display = "none";

        // Ask supported mobile browsers to use the rear camera
        imageInput.setAttribute("capture", "environment");

        imageInput.click();

    });

    // Choose an existing image from gallery
    chooseGallery?.addEventListener("click", () => {

        imageOptions.style.display = "none";

        // Remove camera preference to open the normal file picker
        imageInput.removeAttribute("capture");

        imageInput.click();

    });

    /* ======================================================
       IMAGE PREVIEW AND VALIDATION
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
            "Image selected successfully. Ready to upload!",
            "success"
        );

    });

    /* ======================================================
       REMOVE SELECTED IMAGE
    ====================================================== */

    removeImage?.addEventListener("click", () => {

        if (imageInput) {
            imageInput.value = "";
            imageInput.removeAttribute("capture");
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

        /* ----- Validate selected image ----- */

        const selectedFile = imageInput?.files[0];

        if (selectedFile) {

            const allowedTypes = [
                "image/jpeg",
                "image/png",
                "image/webp"
            ];

            if (!allowedTypes.includes(selectedFile.type)) {

                API.setMessage(
                    reportMessage,
                    "Please select a JPG, PNG or WEBP image.",
                    "error"
                );

                return;
            }

            if (selectedFile.size > 5 * 1024 * 1024) {

                API.setMessage(
                    reportMessage,
                    "Image size must be less than 5 MB.",
                    "error"
                );

                return;
            }

        }

        /* ----- Combine descriptions ----- */

        const finalDescription = additionalDetails
            ? `${description}\nAdditional details: ${additionalDetails}`
            : description;

        /* ==================================================
           CREATE FORMDATA
        ================================================== */

        const formData = new FormData();

        formData.append("itemName", itemName);

        formData.append("category", category);

        formData.append("description", finalDescription);

        formData.append("location", location);

        formData.append("date", date);

        formData.append(
            "itemType",
            itemType === "lost" ? "Lost" : "Found"
        );

        // Upload selected camera or gallery image
        if (selectedFile) {

            formData.append("image", selectedFile);

        } else {

            // Use image URL if no local file was selected
            formData.append("image", image);

        }

        /* ==================================================
           SEND REPORT TO BACKEND
        ================================================== */

        const submitButton = reportForm.querySelector(
            'button[type="submit"]'
        );

        try {

            if (submitButton) {

                submitButton.disabled = true;
                submitButton.textContent = "Uploading...";

            }

            API.setMessage(
                reportMessage,
                selectedFile
                    ? "Uploading image and submitting your report..."
                    : "Submitting your report...",
                "success"
            );

            const result = await API.request("/items", {

                method: "POST",

                body: formData

            });

            API.setMessage(
                reportMessage,
                result.message ||
                    "Your report was submitted successfully!",
                "success"
            );

            /* ----- Reset form ----- */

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

            if (imageOptions) {
                imageOptions.style.display = "none";
            }

            if (imageInput) {
                imageInput.removeAttribute("capture");
            }

            /* ----- Redirect to homepage ----- */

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

            if (submitButton) {

                submitButton.disabled = false;
                submitButton.textContent = "Submit Report →";

            }

        }

    });

});