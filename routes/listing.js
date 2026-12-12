const express=require("express");
const router=express.Router();
const wrapAsync=require("../utils/wrapAsync.js");
const ExpressError=require("../utils/ExpressError.js");
const { listingSchema,reviewSchema }=require("../Schema.js");
const Listing=require("../models/listing.js");
const {isLoggedin}=require("../middlewares.js");
const {isOwner}=require("../middlewares.js");
const listingController=require("../controllers/listing.js");
const { create } = require("../models/reviews.js");
const multer=require("multer");
const {storage}=require("../cloudConfig.js");
const updload =multer({storage})  


//listing validate schema-
const validateListing=(req,res,next)=>{
  let{error}=listingSchema.validate(req.body);
  if(error){
    let errMsg=error.details.map((el)=>el.message).join(",");
    throw new ExpressError(400,errMsg);
  }else{
    next();
  }
  };


//index route
router.get("/",wrapAsync(listingController.index));

//search
router.get("/search",listingController.searchListing);

// category filter route
router.get("/category/:cat", wrapAsync(listingController.filterByCategory));

//new route
router.get("/new",isLoggedin, listingController.renderNewform); 

//Edit route
router.get("/:id/edit",
  isLoggedin,
  isOwner,
  wrapAsync(listingController.editListing))

//show route
 router.get("/:id" ,
 wrapAsync(listingController.showListing)
);

//create route
  router.post("/",
    isLoggedin, 
    updload.single("listing[image]"),
     validateListing,
   wrapAsync (listingController.createListing )
  ); 

 //update route
  router.put("/:id",
    isLoggedin,
    isOwner,
    updload.single("listing[image]"),
    validateListing,
    wrapAsync(listingController.updateListing));

//delete route
router.delete("/:id",
  isLoggedin,
  isOwner,
  wrapAsync(listingController.deleteListing));


module.exports=router;