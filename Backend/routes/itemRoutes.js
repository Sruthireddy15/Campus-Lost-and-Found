const express = require("express");
const multer = require("multer");

const router = express.Router();

const {
    createItem,
    getItems,
    getMyItems,
    getItemById,
    updateItem,
    deleteItem
} = require("../controllers/itemController");

const { protect } = require("../middleware/authMiddleware");

// Store uploaded images temporarily in memory
const storage = multer.memoryStorage();

const upload = multer({
    storage: storage,
    limits: {
        fileSize: 5 * 1024 * 1024 // 5 MB maximum
    },
    fileFilter: (req, file, cb) => {
        const allowedTypes = [
            "image/jpeg",
            "image/png",
            "image/webp"
        ];

        if (allowedTypes.includes(file.mimetype)) {
            cb(null, true);
        } else {
            cb(new Error("Only JPG, PNG and WEBP images are allowed."));
        }
    }
});

// Get all items
router.get("/", getItems);

// Get logged-in user's items
router.get("/my-items", protect, getMyItems);

// Get item by ID
router.get("/:id", getItemById);

// Create item with optional image upload
router.post("/", protect, upload.single("image"), createItem);

// Update item
router.put("/:id", protect, updateItem);

// Delete item
router.delete("/:id", protect, deleteItem);

module.exports = router;