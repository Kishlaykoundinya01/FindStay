const mongoose = require("mongoose");
const initData = require("./data.js");
const Listing = require("../models/listing.js");

const MONGO_URL = "mongodb://127.0.0.1:27017/findstay";

async function main() {
    await mongoose.connect(MONGO_URL);
}

const initDB = async () => {
    try {
        await main();
        console.log("Connected to DB");

        await Listing.deleteMany({});

        // We add the owner AND a default category to every listing in our sample data
        const updatedData = initData.data.map((obj) => ({
            ...obj, 
            owner: '6953db216e1efe01ff61c8e0',
            category: obj.category || "Trending" // Fallback to "Trending" if not specified in data.js
        }));

        await Listing.insertMany(updatedData);
        
        console.log("Data was initialized with owner and categories.");
        mongoose.connection.close(); 
    } catch (err) {
        console.log("Error during initialization:", err);
    }
}

initDB();