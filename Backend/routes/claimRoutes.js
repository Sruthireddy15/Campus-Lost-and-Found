const express = require("express");
const router = express.Router();

const {
    submitClaim,
    getMyClaims,
    getReceivedClaims,
    getAllClaims,
    updateClaimStatus
} = require("../controllers/claimController");

const {
    protect,
    adminOnly
} = require("../middleware/authMiddleware");

console.log("CLAIM ROUTES LOADED");

// Test route
router.get("/test", (req, res) => {
    res.send("Claims route is working!");
});

// Student routes
router.post("/", protect, submitClaim);
router.get("/my-claims", protect, getMyClaims);

// Finder: Claims received for their reported items
router.get("/received", protect, getReceivedClaims);

// Admin: View all claims
router.get("/all", protect, adminOnly, getAllClaims);

// Finder: Approve or reject claims for their own items
router.put("/:id/status", protect, updateClaimStatus);

module.exports = router;