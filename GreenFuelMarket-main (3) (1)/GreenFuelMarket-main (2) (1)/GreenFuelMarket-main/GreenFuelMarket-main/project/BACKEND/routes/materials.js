

// const express = require("express");
// const router = express.Router();
// const Material = require("../models/Material"); // Mongoose model


// // Fetch all materials
// router.get("/", async (req, res) => {
//     try {
//         const materials = await Material.find();
//         res.status(200).json(materials);
//     } catch (error) {
//         console.error("Error fetching materials:", error);
//         res.status(500).json({ message: "Failed to fetch materials", error: error.message });
//     }
// });

// // Add a new material
// router.post("/", async (req, res) => {  // Changed '/add' to '/'
//     try {
//         const { name, category, price, quantity, unit, location, description, section, image, seller } = req.body;

//         // Check if required fields are present
//         if (!name || !category || !price || !quantity || !unit || !location || !description) {
//             return res.status(400).json({ message: "All fields are required!" });
//         }

//         const newMaterial = new Material({
//             name,
//             category,
//             price,
//             quantity,
//             unit,
//             location,
//             description,
//             section,
//             image,
//             seller
//         });

//         await newMaterial.save();
//         res.status(201).json({ message: "Material listed successfully!", material: newMaterial });

//     } catch (error) {
//         console.error("Error saving material:", error);
//         res.status(500).json({ message: "Failed to list material", error: error.message });
//     }
// });

// module.exports = router;


import express from "express";
import Material from "../models/Material.js";

const router = express.Router();

// Fetch all materials
router.get("/", async (req, res) => {
    try {
        const materials = await Material.find();
        res.status(200).json(materials);
    } catch (error) {
        console.error("Error fetching materials:", error);
        res.status(500).json({ message: "Failed to fetch materials", error: error.message });
    }
});

// Add a new material
router.post("/", async (req, res) => {  
    try {
        const { name, category, price, quantity, unit, location, description, section, image, phone, email, seller } = req.body;

        if (!name || !category || !price || !quantity || !unit || !location || !description || !phone || !email) {
            return res.status(400).json({ message: "All fields are required!" });
        }

        const newMaterial = new Material({
            name,
            category,
            price,
            quantity,
            unit,
            location,
            description,
            section,
            image,
            phone,  
            email,   
            seller
        });

        await newMaterial.save();
        res.status(201).json({ message: "Material listed successfully!", material: newMaterial });

    } catch (error) {
        console.error("Error saving material:", error);
        res.status(500).json({ message: "Failed to list material", error: error.message });
    }
});

// Delete a material
router.delete("/:id", async (req, res) => {
    try {
        const material = await Material.findByIdAndDelete(req.params.id);
        if (!material) {
            return res.status(404).json({ message: "Material not found" });
        }
        res.json({ message: "Material deleted successfully" });
    } catch (error) {
        console.error("Error deleting material:", error);
        res.status(500).json({ message: "Failed to delete material", error: error.message });
    }
});

// Update material stock
router.put("/:id/stock", async (req, res) => {
    try {
        const { quantity } = req.body;
        if (quantity === undefined || quantity < 0) {
            return res.status(400).json({ message: "Valid quantity is required" });
        }
        const material = await Material.findByIdAndUpdate(
            req.params.id,
            { quantity },
            { new: true }
        );
        if (!material) {
            return res.status(404).json({ message: "Material not found" });
        }
        res.json({ message: "Stock updated successfully", material });
    } catch (error) {
        console.error("Error updating stock:", error);
        res.status(500).json({ message: "Failed to update stock", error: error.message });
    }
});

export default router;
