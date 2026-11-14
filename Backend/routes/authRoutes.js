const express = require("express");
const router = express.Router();

const {
    registerUser,
    loginUser
} = require("../controllers/authController");

console.log("AUTH ROUTES LOADED");

router.get("/test", (req, res) => {
    res.send("Auth route is working!");
});

router.post("/register", registerUser);

router.post("/login", loginUser);

module.exports = router;
