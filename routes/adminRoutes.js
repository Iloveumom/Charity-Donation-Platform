const express = require("express");
const router = express.Router();

const { authenticate } = require("../middlewares/auth");
const { adminauth } = require("../middlewares/adminauth");
const admin=require("../controllers/adminContoller");


router.post("/login",admin.adminLogin);

router.get("/dashboard",authenticate,adminauth,admin.dashboard);
router.get("/charities/pending", authenticate,adminauth, admin.pendingCharities);
router.put("/charities/:id/approve",authenticate, adminauth, admin.approveCharity);
router.put("/charities/:id/reject",authenticate, adminauth, admin.rejectCharity);

router.get("/users", authenticate,adminauth,admin.getUsers);
router.put("/users/:id/block", adminauth, admin.blockUser);
module.exports = router;