const mongoose = require("mongoose");

const claimSchema = new mongoose.Schema({

    // Item being claimed
    item: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Item",
        required: true
    },

    // Student who submitted the claim
    claimant: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },

    // Reason for claiming the item
    message: {
        type: String,
        required: true
    },

    // Claim status
    status: {
        type: String,
        enum: ["Pending", "Approved", "Rejected"],
        default: "Pending"
    }

}, { timestamps: true });

module.exports = mongoose.model("Claim", claimSchema);