const express=require("express");
const wrapAsync = require("../utils/wrapAsync");
const router = express.Router();
const User = require("../models/user");
const passport=require("passport");
const { saveRedirectUrl } = require("../middlewares.js");
const userController=require("../controllers/user.js");
const { isLoggedin } = require("../middlewares.js");
const { upload } = require("../middlewares.js");

router.get("/signup", userController.renderSignupform);

router.post("/signup",
wrapAsync(userController.signup)) ;


router.get("/login",userController.renderLoginform);

router.post("/login",
    saveRedirectUrl,
    passport.authenticate("local",{
        failureRedirect:"/login",
        failureFlash:true,
    }),userController.login);


router.get("/logout",userController.logout);


router.get("/dashboard",isLoggedin,
    (req,res,next)=>{
    console.log("👉 DASHBOARD ROUTE HIT");
    next();
},userController.showDashboard);


// profile page
router.get("/profile", isLoggedin, userController.renderProfile);

// update profile
router.post("/profile", 
isLoggedin,
 upload.single("avatar"), 
 wrapAsync(userController.updateProfile));

router.get("/recent",userController.renderRecent);


module.exports=router;

  