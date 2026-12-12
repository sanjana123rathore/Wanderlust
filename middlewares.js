const Listing=require("./models/listing.js");
const Review = require("./models/reviews.js");
const multer = require("multer");
const { storage } = require("./cloudConfig.js");
const upload = multer({ storage });


module.exports.isLoggedin=(req,res,next)=>{
if(!req.isAuthenticated()){
  //redirect url
  req.session.redirectUrl=req.originalUrl;
   req.flash("error","You must be log in to continue");
    return res.redirect("/login");
  }
  next();
}

module.exports.saveRedirectUrl=(req,res,next)=>{
  if(req.session.redirectUrl){
    res.locals.redirectUrl=req.session.redirectUrl;
  }
  next()
}

module.exports.isOwner=async (req,res,next)=>{
    const { id } = req.params;
    const listing = await Listing.findById(id);
      // safety check
      if (!listing) {
        req.flash("error", "Listing not found!");
        return res.redirect("/listings");
      }
      if (!listing.owner) {
    req.flash("error", "Listing owner does not exist anymore");
    return res.redirect("/listings");
  }

    if(!req.user ||!listing.owner.equals(req.user._id)){
       req.flash("error","This action isn’t allowed. Only the creator of this listing can make changes.")
        return res.redirect(`/listings/${id}`);
    }
    next();
}

module.exports.isAuthor=async (req,res,next)=>{
    const { id,reviewId } = req.params;
    const  review = await Review.findById(reviewId);
      // safety check
      if (!review) {
        req.flash("error", "Review not found!");
        return res.redirect("/listings");
      }

    if(!review.author.equals(req.user._id)){
       req.flash("error","This action isn’t allowed. Only the creator of this listing can make changes.")
        return res.redirect(`/listings/${id}`);
    }
    next();
}
module.exports.upload=upload;