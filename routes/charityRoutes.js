const express = require("express");
const router = express.Router();
const { authenticate } = require("../middlewares/auth");
const {registerCharity,getApprovedCharities,
updateCharityStatus,getMyCharities,updateCharityById,getCharityById,
 getCharityDetailsForDonation,updateMyCharity}= require("../controllers/charityController");
const {charityDonations}=require("../controllers/donationController");
// User / Charity registration
router.post("/register", authenticate,registerCharity);
// Public list
router.get("/",getApprovedCharities);
router.get("/:charityId/donations",charityDonations);
router.get("/:charityId/donate-details", getCharityDetailsForDonation);


//aut charity of user
router.get("/my",authenticate,getMyCharities);

// View single charity
router.get("/my/:id", authenticate,getCharityById);

// Edit charity
router.put("/my/:id", authenticate,updateCharityById);

router.put("/myitem/:id", authenticate, updateMyCharity);
// Admin approve or reject
router.put("/:id/status", authenticate,updateCharityStatus);


module.exports = router;