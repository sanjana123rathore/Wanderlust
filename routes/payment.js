const express = require("express");
const router = express.Router();
const Payment = require("../models/payment");
const Booking = require("../models/booking");
const paymentController = require("../controllers/payment");

router.post("/mock-checkout", (req, res) => {
  const { amount, bookingId } = req.body;
  res.redirect(`/payments/mock-gateway?bookingId=${bookingId}&amount=${amount}`);
});

router.get("/mock-gateway",paymentController.showGateway );

router.post("/mock-success", paymentController.paymentSuccess);

router.post("/mock-failure",  paymentController.paymentFailure);

module.exports = router;