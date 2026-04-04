const mongoose=require("mongoose");
const initData=require("./data.js");
const Listing=require("../models/listing.js");
 const mongo_url= "mongodb://127.0.0.1:27017/wanderlust";

 main()
 .then(()=>{
   console.log("connected");
 })
 .catch((err)=>{
     console.log("something is wrong , Plz try again later")
 })
 
 //creating a function main where we connecting our database
 async function  main() {
  await  mongoose.connect(mongo_url); 
 }

 const initDB=async ()=>{
   await Listing.deleteMany({});
  initData.data= initData.data.map((obj)=>({...obj,owner:'69ba336c6783ee3ba9d5f832'}));
   await Listing.insertMany(initData.data);
   console.log("data was initialize");
 }

 initDB();