 
const Listing=require("../models/listing.js");
const axios = require("axios");
module.exports.index=async (req,res)=>{
  const allListings= await Listing.find({});
  res.render("listings/index.ejs",{allListings});
}

module.exports.renderNewform=(req,res)=>{
  res.render("listings/new.ejs")
}

module.exports.showListing=async (req,res)=>{
  let {id}=req.params;
 const listing=await Listing.findById(id)
 .populate({
  path:"reviews",
  populate:{
    path:"author"
  },
 })
 .populate("owner");
 
 if(!listing){
  req.flash("error","Listing you requested for does not exist!");
 return res.redirect("/listings");
 }

  if (!listing.owner) {
    req.flash("error", "Owner of this listing no longer exists");
  }

 res.render("listings/show.ejs",{listing});
}

//create listing
module.exports.createListing = async (req, res, next) => {
  let url = req.file.path;
  let filename = req.file.filename;

  const location = req.body.listing.location;

  const response = await axios.get("https://nominatim.openstreetmap.org/search", {
    params: {
      q: location,
      format: "json",
      limit: 1
    },
    headers: {
      "User-Agent": "wanderlust-app"
    }
  });

  const data = response.data;

  // if (!data || data.length === 0) {
  //   req.flash("error", "Location not found!");
  //   return res.redirect("/listings/new");
  // }

let coordinates;

if (!data || data.length === 0) {
  console.log("Location not found → using default coords");
  
  // Default coords (India center)
  coordinates = [77.2090, 28.6139]; 
} else {
  coordinates = [
    parseFloat(data[0].lon),
    parseFloat(data[0].lat),
  ];
}



  const newListing = new Listing(req.body.listing);

  newListing.owner = req.user._id;
  newListing.image = { url, filename };

  // newListing.geometry = {
  //   type: "Point",
  //   coordinates: [
  //     parseFloat(data[0].lon), 
  //     parseFloat(data[0].lat)]
  // };
  
newListing.geometry = {
  type: "Point",
  coordinates: coordinates
};

  await newListing.save();

  req.flash("success", "New Listing Created successfully!");
   res.redirect(`/listings/${newListing._id}`);
   // res.redirect(`/listings/category/${newListing.category}`);

};
//filter
module.exports.filterByCategory = async (req, res) => {
  const { cat } = req.params;
  const listings = await Listing.find({ category: cat });
  res.render("listings/index", { allListings: listings, cat});
};


//edit listing
module.exports.editListing=async (req,res)=>{
   let {id}=req.params;
   const listing=await Listing.findById(id);
   let originalImageUrl=listing.image.url;
   originalImageUrl=originalImageUrl.replace("/upload","/upload/w_250")
  res.render("listings/edit.ejs",{listing,originalImageUrl});

}
//update listing
module.exports.updateListing=async (req, res) => {
    let { id } = req.params;
    let listing=await Listing.findByIdAndUpdate(id,{...req.body.listing},{new:true});
    if(typeof req.file !="undefined"){
     let url=req.file.path;
     let filename=req.file.filename;
     listing.image={url,filename};
     await listing.save()
    }
     
  req.flash("success","Listing Updated Successfully!");
  res.redirect(`/listings/${id}`);
}

//delete listing
module.exports.deleteListing=async (req,res)=>{
  let {id}=req.params;
  const deletedListing=await Listing.findByIdAndDelete(id);
  req.flash("success","Listing Deleted Successfully!")
  res.redirect("/listings")
}

//search listing
module.exports.searchListing = async (req, res) => {
  try {
    const { q } = req.query;

    if (!q || q.trim() === "") {
      req.flash("error", "Search empty!");
      return res.redirect("/listings");
    }

    const listings = await Listing.find({
      $or: [
        { title: { $regex: q, $options: "i" } },
        { location: { $regex: q, $options: "i" } },
        { country: { $regex: q, $options: "i" } }
      ]
    });

    res.render("listings/index.ejs", { allListings: listings });

  } catch (err) {
    console.log("SEARCH ERROR:", err);
    res.redirect("/listings");
  }
};