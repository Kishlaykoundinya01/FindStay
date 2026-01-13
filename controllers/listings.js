const mongoose = require("mongoose");
const initData = require("../init/data.js");
const Listing= require("../models/listing.js");

const MONGO_URL = "mongodb://127.0.0.1:27017/findstay";

// main()
//  .then(() => {
//     console.log("Connected to DB");
// })
//  .catch((err)=>{
//     console.log(err);
// });

// async function main(){
//     await mongoose.connect(MONGO_URL);
// }

// const initDB = async () => {
   
//     await Listing.deleteMany({});

   
//     const updatedData = initData.data.map((obj) => ({
//         ...obj,
//         owner: "6953db216e1efe01ff61c8e0", // The ID you provided
//     }));

    
//     await Listing.insertMany(updatedData);

//     console.log("Data was initialized with owner assigned.");
// };


// initDB();

// const initDB = async () => {
//     await Listing.deleteMany({});
//     await Listing.insertMany(initData.data);
//     console.log("Data was initialized");
// }

// initDB();




module.exports.index = async (req, res) => {
    const { category, search } = req.query;
    let filter = {};

    if (category) {
        filter = { category: category };
    } else if (search) {
        filter = {
            $or: [
                { title: { $regex: search, $options: "i" } },
                { category: { $regex: search, $options: "i" } },
                { location: { $regex: search, $options: "i" } } 
            ]
        };
    }

    const allListings = await Listing.find(filter);
    res.render("listings/index", { allListings });
};


module.exports.renderNewForm = (req, res) => {
    res.render("listings/new");
}


module.exports.showListing = async (req, res, next) => {
    let { id } = req.params;
    const listing = await Listing.findById(id).populate({path: "reviews", populate: {path:"author",},}).populate("owner");

    if (!listing) {
        req.flash("error", "Listing no longer exist!");
        return res.redirect("/listings"); 
    }

    res.render("listings/show.ejs", { listing });
}


module.exports.createListing = async (req, res, next) => {
    let url = req.file.path;
    let filename = req.file.filename;
    const newListing = new Listing(req.body.listing);
    newListing.owner = req.user._id;
    newListing.image = { url, filename };
    await newListing.save();
    req.flash("success", "New Listing Created!");
    res.redirect("/listings");
};


module.exports.renderEditForm = async (req, res) => {
    const { id } = req.params;
    const listing = await Listing.findById(id);
    if(!listing){
         req.flash("error"," Listing no longer exist!");
         res.redirect("/listings");
    }
    let originalImageUrl = listing.image.url;
    originalImageUrl = originalImageUrl.replace("/upload", "/upload/h_300,w_250,c_fill");
    res.render("listings/edit", { listing, originalImageUrl });
}


module.exports.updateListing = async (req, res) => {
    let { id } = req.params;
    let listing = await Listing.findByIdAndUpdate(id, { ...req.body.listing });

    if(typeof req.file !== "undefined"){
    let url = req.file.path;
    let filename = req.file.filename;
    listing.image = {url,filename};
    await listing.save();
    }
     req.flash("success","Listing Updated!")
    res.redirect(`/listings/${id}`);
}


module.exports.renderBookingPage = async (req, res) => {
    let { id } = req.params;
    const listing = await Listing.findById(id);
    if (!listing) {
        req.flash("error", "Listing you requested for does not exist!");
        return res.redirect("/listings");
    }
    res.render("listings/book.ejs", { listing });
};

module.exports.destroyListing = async (req, res) => {
    let { id } = req.params;
    let deletedListing = await Listing.findByIdAndDelete(id);
    console.log(deletedListing);
    req.flash("success","Listing Deleted!")
    res.redirect("/listings");
}


