const express = require("express");
const router = express.Router();
const {createDonation,verifyDonation,myDonations,downloadMyDonationById} = require("../controllers/donationController");
const { authenticate } = require("../middlewares/auth");

router.post("/create", authenticate,createDonation);
router.get("/verify/:orderId",verifyDonation);

// My donations (login required)
router.get("/my", authenticate, myDonations);

//download from s3 and upload 
router.get("/download/:id", authenticate, downloadMyDonationById);
module.exports = router;