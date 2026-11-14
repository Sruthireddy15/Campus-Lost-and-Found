const Claim = require("../models/Claim");
const Item = require("../models/Item");

// Submit a claim
const submitClaim = async (req, res) => {
    try {
        const { itemId, message } = req.body;

        if (!itemId || !message) {
            return res.status(400).json({
                message: "Item ID and message are required"
            });
        }

        const item = await Item.findById(itemId);

        if (!item) {
            return res.status(404).json({
                message: "Item not found"
            });
        }

        if (item.itemType !== "Found") {
            return res.status(400).json({
                message: "Only found items can be claimed"
            });
        }

        // Check whether another student has already claimed this item
const approvedClaim = await Claim.findOne({
    item: itemId,
    status: "Approved"
});

if (approvedClaim) {
    return res.status(400).json({
        message: "This item has already been claimed."
    });
}

        // Finder cannot claim their own found item
        if (item.reportedBy.toString() === req.user._id.toString()) {
            return res.status(400).json({
                message: "You cannot claim your own reported item"
            });
        }

        const existingClaim = await Claim.findOne({
            item: itemId,
            claimant: req.user._id
        });

        if (existingClaim) {
            return res.status(400).json({
                message: "You have already claimed this item"
            });
        }

        const newClaim = new Claim({
            item: itemId,
            claimant: req.user._id,
            message
        });

        await newClaim.save();

        res.status(201).json({
            message: "Claim submitted successfully",
            claim: newClaim
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};


// Student: Get claims submitted by them
const getMyClaims = async (req, res) => {
    try {
        const claims = await Claim.find({
            claimant: req.user._id
        })
        .populate("item", "itemName category location");

        res.status(200).json(claims);

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};


// Finder: Get claims received for their items
const getReceivedClaims = async (req, res) => {
    try {
        const myItems = await Item.find({
            reportedBy: req.user._id
        }).select("_id");

        const itemIds = myItems.map(item => item._id);

        const claims = await Claim.find({
            item: { $in: itemIds }
        })
        .populate("item")
        .populate("claimant", "name email");

        res.status(200).json(claims);

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};


// Admin: Get all claims
const getAllClaims = async (req, res) => {
    try {
        const claims = await Claim.find()
            .populate("item")
            .populate("claimant", "name email");

        res.status(200).json(claims);

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};


// Finder: Approve or reject claims for their own items
const updateClaimStatus = async (req, res) => {
    try {
        const { status } = req.body;

        if (!["Approved", "Rejected"].includes(status)) {
            return res.status(400).json({
                message: "Status must be Approved or Rejected"
            });
        }

        const claim = await Claim.findById(req.params.id)
            .populate("item");

        if (!claim) {
            return res.status(404).json({
                message: "Claim not found"
            });
        }

        if (!claim.item) {
            return res.status(404).json({
                message: "Related item not found"
            });
        }

        // Only the student who reported this item can review its claims
        if (
            claim.item.reportedBy.toString() !==
            req.user._id.toString()
        ) {
            return res.status(403).json({
                message: "Only the finder of this item can review this claim"
            });
        }

        // Prevent changing an already reviewed claim
        if (claim.status !== "Pending") {
            return res.status(400).json({
                message: "This claim has already been reviewed"
            });
        }

        claim.status = status;
await claim.save();

// If approved, reject other pending claims for this item
if (status === "Approved") {
    await Claim.updateMany(
        {
            item: claim.item._id,
            _id: { $ne: claim._id },
            status: "Pending"
        },
        {
            $set: { status: "Rejected" }
        }
    );
}

        res.status(200).json({
            message: `Claim ${status.toLowerCase()} successfully`,
            claim
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};


module.exports = {
    submitClaim,
    getMyClaims,
    getReceivedClaims,
    getAllClaims,
    updateClaimStatus
};