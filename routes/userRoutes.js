const express = require("express");
const router = express.Router();
const upload = require("../middlewares/upload");

const { authenticate } = require("../middlewares/auth");
const {getProfile,updateprofile} = require("../controllers/userController");
router.get("/profile", authenticate, getProfile);
router.put("/updateprofile", authenticate,upload.single("profileImage"),updateprofile);
module.exports = router;