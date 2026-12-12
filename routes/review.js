const express=require("express");
 
const router = express.Router({ mergeParams: true });
const wrapAsync=require("../utils/wrapAsync.js");
const ExpressError=require("../utils/ExpressError.js");
const { listingSchema,reviewSchema }=require("../Schema.js");
const Review=require("../models/reviews.js");
const Listing = require("../models/listing.js");
const {isLoggedin}=require("../middlewares.js");
const {isAuthor}=require("../middlewares.js");
const reviewController=require("../controllers/reviews.js");

//review validate schema
const validateReview=(req,res,next)=>{
  let{error}=reviewSchema.validate(req.body);
  if(error){
    let errMsg=error.details.map((el)=>el.message).join(",");
    throw new ExpressError(400,errMsg);
  }else{
    next();
  }
  };


//POST review 
router.post("/", 
  isLoggedin,  
  validateReview,wrapAsync(reviewController.newReview));

//deleting review
router.delete("/:reviewId",
   isLoggedin,
   isAuthor,
  wrapAsync(reviewController.deleteReview));

module.exports=router;  