console.log("db.js loaded");

const mongoose = require("mongoose");

const connectDB = async () => {
    try {
        console.log("Connecting to MongoDB...");

        await mongoose.connect(process.env.MONGO_URI);

        console.log("MongoDB Connected Successfully");
        return true;

    } catch (error) {
        console.log("MongoDB Error:");
        console.log(error);
        return false;
    }
};

module.exports = connectDB;