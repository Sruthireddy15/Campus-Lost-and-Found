
const express = require("express");
const router = express.Router();

const {
    registerUser,
    loginUser
} = require("../controllers/authController");

console.log("AUTH ROUTES LOADED");

// Test route
router.get("/test", (req, res) => {
    res.send("Auth route is working!");
});

// Register route
router.post("/register", registerUser);

// Login route
router.post("/login", loginUser);

module.exports = router;