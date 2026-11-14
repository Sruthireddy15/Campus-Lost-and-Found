const express = require("express");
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

// Get all items
router.get("/", getItems);

// IMPORTANT: Keep this BEFORE /:id
router.get("/my-items", protect, getMyItems);

// Get one item by ID
router.get("/:id", getItemById);

// Create item
router.post("/", protect, createItem);

// Update item
router.put("/:id", protect, updateItem);

// Delete item
router.delete("/:id", protect, deleteItem);

module.exports = router;