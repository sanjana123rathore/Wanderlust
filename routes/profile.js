const express = require("express");
const router = express.Router();
const profileController = require("../controllers/profile.js");
const multer = require("multer");
const upload = multer({ dest: "uploads/" });

router.get("/", (req, res) => {
  res.render("profiles/profile", { user: req.user });
});

router.post("/update", upload.single("avatar"), profileController.updateProfile);

module.exports = router;