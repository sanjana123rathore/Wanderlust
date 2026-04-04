const User = require("../models/user");
const Booking = require("../models/booking");
 const Listing = require("../models/listing");


module.exports.signup = async (req,res,next)=>{
    try{
        const {username,email,password,redirectUrl,phone} = req.body;

        const newuser = new User({email,username,phone});
        const registeredUser = await User.register(newuser,password);

        req.login(registeredUser,(err)=>{
            if(err){ return next(err); }
            const redirect = redirectUrl || req.session.redirectUrl || "/listings";
            delete req.session.redirectUrl;

            req.flash("success","Account created successfully!");
            res.redirect(redirect);
        });
    }
    catch(error){
        req.flash("error",error.message);
        res.redirect("/signup");
    }
}



module.exports.renderSignupform=(req,res)=>{
    res.render("users/signup.ejs", { redirectUrl: req.query.redirectUrl });
}


module.exports.renderLoginform=(req,res)=>{
    res.render("users/login.ejs", { redirectUrl: req.query.redirectUrl }); 
}

module.exports.login=async (req,res)=>{
         const redirectUrl = req.session.redirectUrl || "/listings";
           console.log("Redirect target:", req.session.redirectUrl); 
         delete req.session.redirectUrl;

        req.flash("success","Welcome back to WanderLust!");
        res.redirect(redirectUrl); 
    }

  module.exports.logout=(req,res,next)=>{
    req.logout((err)=>{
        if(err){
            return next(err);
        }
        req.flash("success","You are logged out successfully!")
        res.redirect("/listings");
    });
}

//dashboard
module.exports.showDashboard=async(req,res)=>{
     console.log("👉 DASHBOARD CONTROLLER RUNNING");
     if(!req.user){
    req.flash("error","Please login first");
    return res.redirect("/login");
  }
  try{
   const bookings = await Booking
        .find({ userId: req.user._id })
        .populate("listingId")
        .sort({createdAt:-1});

  res.render("users/dashboard", { 
      user: req.user, 
      bookings 
  });
}
catch(err){
    console.error(err);
    res.send("Something went wrong");
}
};

// render profile
module.exports.renderProfile = (req,res)=>{
    res.render("profiles/profile",{ user:req.user });
};

//update profile 
module.exports.updateProfile = async (req,res)=>{
  try{
    const { username, email, phone } = req.body;

    if(!username || !email){
        req.flash("error","Name and Email are required");
        return res.redirect("/profile");
    }

    const existingUser = await User.findOne({ email });
    if(existingUser && existingUser._id.toString() !== req.user._id.toString()){
        req.flash("error","Email already in use");
        return res.redirect("/profile");
    }

    const updateData = { username, email, phone };

    // ⭐ Avatar upload check
    if(req.file){
         console.log("FILE 👉", req.file); 
        updateData.avatar = {
            url: req.file.path,
            filename: req.file.filename
        };
    }

    const updatedUser = await User.findByIdAndUpdate(
        req.user._id,
        updateData,
        { new:true }
    );

    // session refresh
    req.login(updatedUser,(err)=>{
        if(err){
            req.flash("error","Session update error");
            return res.redirect("/profile");
        }

        req.flash("success","Profile updated successfully!");
        res.redirect("/profile");
    });

  }catch(err){
    console.log(err);
    req.flash("error","Something went wrong");
    res.redirect("/profile");
  }
};

module.exports.renderRecent = async (req, res) => {
  try {
    // userId field use karo, kyunki schema me userId hai (na ki user)
    const latestBooking = await Booking.findOne({ userId: req.user._id })
      .populate("listingId") // listing details fetch karne ke liye
      .sort({ createdAt: -1 });

    res.render("bookings/recent", { booking: latestBooking });
  } catch (err) {
    console.error("Error fetching recent booking:", err);
    res.status(500).send("Server Error");
  }
};
