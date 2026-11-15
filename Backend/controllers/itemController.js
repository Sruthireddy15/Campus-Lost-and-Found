const Item = require("../models/Item");
const cloudinary = require("../config/cloudinary");

// Upload image to Cloudinary
const uploadToCloudinary = (fileBuffer) => {
    return new Promise((resolve, reject) => {
        const uploadStream = cloudinary.uploader.upload_stream(
            {
                folder: "campus-lost-and-found"
            },
            (error, result) => {
                if (error) {
                    reject(error);
                } else {
                    resolve(result);
                }
            }
        );

        uploadStream.end(fileBuffer);
    });
};

// Create item
const createItem = async (req, res) => {
    try {
        let imageUrl = req.body.image || "";

        // Upload selected image if available
        if (req.file) {
            const result = await uploadToCloudinary(req.file.buffer);
            imageUrl = result.secure_url;
        }

        const newItem = new Item({
            ...req.body,
            image: imageUrl,
            reportedBy: req.user._id
        });

        const savedItem = await newItem.save();

        res.status(201).json({
            message: "Item reported successfully",
            item: savedItem
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Get all items with search and filter
const getItems = async (req, res) => {
    try {
        const { itemName, category, location, itemType } = req.query;

        let filter = {};

        if (itemName) {
            filter.itemName = { $regex: itemName, $options: "i" };
        }

        if (category) {
            filter.category = category;
        }

        if (location) {
            filter.location = { $regex: location, $options: "i" };
        }

        if (itemType) {
            filter.itemType = itemType;
        }

        const items = await Item.find(filter);

        res.status(200).json(items);

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Get items reported by logged-in student
const getMyItems = async (req, res) => {
    try {
        const items = await Item.find({
            reportedBy: req.user._id
        }).sort({ createdAt: -1 });

        res.status(200).json(items);

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Get item by ID
const getItemById = async (req, res) => {
    try {
        const item = await Item.findById(req.params.id);

        if (!item) {
            return res.status(404).json({
                message: "Item not found"
            });
        }

        res.status(200).json(item);

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Update item
const updateItem = async (req, res) => {
    try {
        const updatedItem = await Item.findByIdAndUpdate(
            req.params.id,
            req.body,
            {
                new: true,
                runValidators: true
            }
        );

        if (!updatedItem) {
            return res.status(404).json({
                message: "Item not found"
            });
        }

        res.status(200).json({
            message: "Item updated successfully",
            item: updatedItem
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Delete item
const deleteItem = async (req, res) => {
    try {
        const deletedItem = await Item.findByIdAndDelete(req.params.id);

        if (!deletedItem) {
            return res.status(404).json({
                message: "Item not found"
            });
        }

        res.status(200).json({
            message: "Item deleted successfully"
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Export functions
module.exports = {
    createItem,
    getItems,
    getMyItems,
    getItemById,
    updateItem,
    deleteItem
};