if(process.env.NODE_ENV!="production"){ require("dotenv").config(); }
const express=require("express"); 
const app=express(); 
const mongoose=require("mongoose"); 
const methodoverride=require("method-override") 
const ejsMate=require("ejs-mate");
  //const mongo_url= "mongodb://127.0.0.1:27017/wanderlust"; 
 
const path=require("path"); 
const ExpressError=require("./utils/ExpressError.js");

const session=require("express-session");
const MongoStore=require("connect-mongo").default;

const flash=require("connect-flash"); 
const passport=require("passport"); 
const LocalStrategy=require("passport-local"); 
const User=require("./models/user.js"); 

const listingRouter=require("./routes/listing.js"); 
const reviewRouter = require("./routes/review.js");
const userRouter=require("./routes/user.js");
const bookingRoutes = require("./routes/booking"); 
const paymentsRouter = require("./routes/payment");
const profileRoutes = require("./routes/profile"); 

const dbUrl=process.env.ATLASDB_URL;
console.log("DB URL:", process.env.ATLASDB_URL);
        //calling main 
  // main() 
  // .then(()=>{ console.log("connected"); })
  // .catch((err)=> {
  //   console.log("something is wrong , Plz try again later")
  //  }) 

// async function main() { await mongoose.connect(dbUrl); } 

async function main() {
  await mongoose.connect(dbUrl);
  console.log("✅ Connected to MongoDB Atlas");

  const TestSchema = new mongoose.Schema({ name: String });
  const Test = mongoose.model("Test", TestSchema);

  await Test.create({ name: "Sanjana" });
  console.log("Document inserted!");
}

main().catch(err => console.error(err));



// app.get("/",(req,res)=>{ res.send("yeah"); });


app.set("view engine","ejs"); 
app.set("views",path.join(__dirname,"views"));
app.use(express.urlencoded({extended:true})); 
app.use(methodoverride("_method"));
app.engine('ejs', ejsMate); 
app.use(express.static(path.join(__dirname,"/public")));

const store=MongoStore.create({
mongoUrl:dbUrl,
crypto:{
    secret:process.env.SECRET,
  },
  touchAfter:24*3600,
})

store.on("error",(err)=>{
  console.log("Error is in mongo session",err)
})

 const sessionOptions={ 
  store,
  secret:process.env.SECRET, 
  resave:false, 
  saveUninitialized:false, 
 cookie:{ 
  expires:Date.now()+7*24*60*60*1000,
   maxAge:7*24*60*60*1000 ,
  //  httpOnly:true,
  }, 
 }; 

 

app.use(session(sessionOptions));
 app.use(flash());
  app.use(passport.initialize()); 
app.use(passport.session()); passport.use(new LocalStrategy(User.authenticate()));
passport.serializeUser(User.serializeUser()); passport.deserializeUser(User.deserializeUser()); 

app.use((req,res,next)=>{ res.locals.success=req.flash("success");
res.locals.error=req.flash("error");
res.locals.currUser=req.user; res.locals.req = req; next(); }) 

app.use("/listings",listingRouter);
app.use("/listings/:id/reviews",reviewRouter); 
app.use("/",userRouter);
 app.use("/bookings", bookingRoutes); 
app.use("/payments", paymentsRouter); 
app.use("/profile",profileRoutes) // Page not found error 
app.use((req, res) => { res.status(404).send("Page Not Found"); }); 
                  // error handler
app.use((err,req,res,next)=>{ let{ statusCode=500,message="Something went wrong!"}=err;
res.status(statusCode).render("error.ejs",{ message }); }) 

//app.listen(8080,()=>{ console.log("i am working"); })

const PORT = process.env.PORT || 8080;
app.listen(PORT, () => {
  console.log("Server running on", PORT);
});

 