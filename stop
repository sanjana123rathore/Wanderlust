const express = require("express");
const router = express.Router();
const Listing=require("../models/listing.js");
const Booking=require("../models/booking.js");
const bookingController = require("../controllers/booking");
 const {isLoggedin}=require("../middlewares.js");
// Create booking
router.post("/create",  (req, res, next) => {
  console.log("✅ /bookings/create route reached");
  next();
}, 
    bookingController.createBooking);

// Summary
router.get("/booking-summary/:id", bookingController.getBookingSummary);
// Update booking (dates/guests)
router.post("/update/:id", bookingController.updateBooking);
// Review page open
router.get("/review/:id", bookingController.getReviewPage);
//review for submit 
router.post("/confirm-booking", bookingController.confirmBooking);
//show page
router.get('/:id', bookingController.showBooking);
//delet booking
router.delete("/:id", bookingController.deleteBooking);

module.exports = router;