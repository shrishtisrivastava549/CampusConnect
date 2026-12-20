const mongoose = require("mongoose");

const resourceSchema = new mongoose.Schema(
    {
        Title: {
            type: String,
            required: true
        },

        Description: {
            type: String,
            required: true
        },

        Category: {
            type: String,
            required: true,
            enum: [
                "Books",
                "Notes",
                "Lab Equipment",
                "Drafting Tools",
                "Electronics",
                "Other"
            ]
        },

        Type: {
            type: String,
            required: true,
            enum: [
                "Sell",
                "Rent",
                "Donate"
            ]
        },

        Price: {
            type: Number,
            default: 0,
            min: 0
        },

        Course: { type: String, enum: ["MCA", "MBA", "BCA", "BBA", "B.Tech"] },

        Semester: { type: String, enum: ["1st", "2nd", "3rd", "4th", "5th", "6th", "7th", "8th"] },

        DemoListing: { type: Boolean, default: false },

        Condition: {
            type: String,
            enum: [
                "New",
                "Like New",
                "Good",
                "Used"
            ]
        },

        Owner: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: false,
            default: null
        },

        ContactEmail: {
            type: String
        },

        ContactPhone: {
            type: String
        },

        Image: {
            type: String
        },

        // Uploaded resource file
        File: {
            type: String
        },

        Status: {
            type: String,
            enum: [
                "pending",
                "approved",
                "rejected",
                "sold"
            ],
            default: "pending"
        }
    },
    {
        timestamps: true
    }
);

resourceSchema.index(
    { Title: 1 },
    { unique: true, partialFilterExpression: { DemoListing: true } }
);

module.exports = mongoose.model("Resource", resourceSchema);