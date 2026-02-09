const Donation = require("../models/Donation");
const Charity = require("../models/Charity");
const Project = require("../models/Project");
const User = require("../models/User");
const { generateSession, paymentVerification } = require("../services/cashfreeService");
const uploadToS3=require('../services/uploadToS3');
const FilesDownloaded=require('../models/filesDownloaded')
const {sendDonationConfirmationMail}=require("../services/brevoMail");

// CREATE DONATION
const createDonation = async (req, res) => {
  try {
    const { charityId, projectId, amount } = req.body;

    // Charity validation
    const charity = await Charity.findByPk(charityId);
    console.log("test",charity);
    if (!charity || charity.status !== "approved") {
      return res.status(400).json({
        success: false,
        message: "Invalid or unapproved charity"
      });
    }

    // Project validation
    const project = await Project.findOne({
      where: { id: projectId, CharityId: charityId }
    });
    if (!project) {
      return res.status(400).json({
        success: false,
        message: "Project not found for this charity"
      });
    }

    // Create donation (PENDING)
    const orderId = `DON_${Date.now()}`;
    const donation = await Donation.create({
      amount,
      CharityId: charityId,
      ProjectId: projectId,
      UserId: req.user.id,
      paymentOrderId: orderId,
      status: "PENDING"
    });

    // Cashfree session
    const paymentSessionId = await generateSession({
      orderId,
      amount,
      user: req.user
    });

    res.json({
      success: true,
      orderId,
      paymentSessionId
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// VERIFY DONATION
const verifyDonation = async (req, res) => {
  try {
    const { orderId } = req.params;

    const donation = await Donation.findOne({
      where: { paymentOrderId: orderId },
      include: [
        { model: Charity, attributes: ["id", "name"] },
        { model: Project, attributes: ["id", "title"] },
        { model: User, attributes: ["id", "name","email"] }
      ]
    });

    if (!donation) {
      return res.status(404).send("Donation not found");
    }
    const paymentData = await paymentVerification(orderId);

    if (paymentData.order_status === "PAID") {
      donation.status = "SUCCESS";
      donation.paymentId = paymentData.cf_order_id;
      await donation.save();

      // update charity/project collection
      console.log("test",donation.amount, donation.ProjectId);
      await Project.increment({ collectedAmount: donation.amount }, { where: { id: donation.ProjectId } });
       
      console.log("ss Donation successful, sending confirmation email...",donation.User.email,donation.User.name);
      // Send donation confirmation email to donor
      if (donation.User && donation.User.email) {
        try {
          console.log("test");
          await sendDonationConfirmationMail(
            donation.User.email,
            donation.User.name,
            donation.Project.title,
            donation.amount
          );
        } catch (emailErr) {
          console.error("Failed to send donation email:", emailErr.message);
        }
        // Redirect to profile or thank-you page
        // Pass info via query params if you want
        return res.redirect(`/profile.html?donationSuccess=1&project=${encodeURIComponent(donation.Project.title)}&amount=${donation.amount}`);
      }
      
    } else {
      // Payment failed
      return res.redirect(`/profile.html?donationSuccess=0`);
    }

  } catch (err) {
    console.error(err);
    return res.redirect(`/profile.html?donationSuccess=0`);
  }
};

// GET MY DONATIONS
const myDonations = async (req, res) => {
  try {
    const donations = await Donation.findAll({
      where: { UserId: req.user.id },
      include: [
        {
          model: Charity,
          attributes: ["id", "name"]
        },
        {
          model: Project,
          attributes: ["id", "title"]
        }
      ],
      order: [["createdAt", "DESC"]]
    });

    res.json({
      success: true,
      count: donations.length,
      donations
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// GET DONATIONS BY CHARITY (project-wise)
const charityDonations = async (req, res) => {
  try {
    const { charityId } = req.params;

    const charity = await Charity.findByPk(charityId);
    if (!charity) {
      return res.status(404).json({
        success: false,
        message: "Charity not found"
      });
    }

    const donations = await Donation.findAll({
      where: {
        CharityId: charityId,
        status: "SUCCESS"
      },
      include: [
        { model: Project, attributes: ["id", "title"] }
      ],
      attributes: ["id", "amount", "createdAt"],
      order: [["createdAt", "DESC"]]
    });

    const totalAmount = donations.reduce((sum, d) => sum + d.amount, 0);

    res.json({
      success: true,
      charity: { id: charity.id, name: charity.name },
      totalDonations: donations.length,
      totalAmount,
      donations
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};
const downloadMyDonationById=async(req,res)=>{
try {
    const UserId = req.user.id;
    const donationId = req.params.id; 
  //Get the donation by ID for the logged-in user
    // const donation = await Donation.findOne({ id: donationId, UserId }); 
     const donation = await Donation.findOne({
      where: { id: donationId, UserId },
      include: [
        {
          model: Charity,
          attributes: ["id", "name"]
        },
        {
          model: Project,
          attributes: ["id", "title"]
        }
      ],
      order: [["createdAt", "DESC"]]
    });
    if (!donation) {
        return res.status(404).json({ success: false, message: "Donation not found" });
    }
    //Convert donation data to JSON string
    const stringifiedDonation = JSON.stringify(donation);

    // Generate safe filename
    const now = new Date();
    const timestamp = now.toISOString().replace(/[:.]/g, "-"); // replace colon/dot for safe filename
    const filename = `Donation_${UserId}_${donationId}_${timestamp}.txt`;
    
    // Upload to S3
    let fileUrl;
    try {
        fileUrl = await uploadToS3(stringifiedDonation, filename);
    } catch (s3Err) {
        console.error("S3 Upload Error:", s3Err);
        return res.status(500).json({ success: false, message: "Failed to upload file to storage" });
    }

    // Store record in database
    await FilesDownloaded.create({
        fileURL: fileUrl,
        UserId: UserId
    });

    //  Send response
    res.status(200).json({ fileUrl, success: true });

} catch (err) {
    console.error("Server Error:", err);
    res.status(500).json({
        success: false,
        message: "Something went wrong",
        error: err.message
    });
}
};
module.exports = { createDonation, verifyDonation, myDonations, charityDonations,downloadMyDonationById};