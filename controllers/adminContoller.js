const { User, Charity, Donation } = require("../models");
const jwt = require("jsonwebtoken");

const { sendCharityStatusMail} = require("../services/brevoMail");


/* ================= DASHBOARD ================= */
const dashboard = async (req, res) => {
  try {
    const totalUsers = await User.count();
    const totalCharities = await Charity.count();

    const donations = await Donation.findAll({
      where: { status: "SUCCESS" },
      attributes: ["amount"]
    });

    const totalDonations = donations.length;
    const totalAmount = donations.reduce((sum, d) => sum + d.amount, 0);

    res.json({
      success: true,
      dashboard: {
        totalUsers,
        totalCharities,
        totalDonations,
        totalAmount
      }
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

/* ================= CHARITIES ================= */
const pendingCharities = async (req, res) => {
  try {
    const charities = await Charity.findAll({
      where: { status: "pending" },
      order: [["createdAt", "DESC"]]
    });

    res.json({ success: true, charities });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};



const approveCharity = async (req, res) => {
  try {
    const { id } = req.params;
    const charity = await Charity.findByPk(id);
    if (!charity) return res.status(404).json({ message: "Charity not found" });

    charity.status = "approved";
    await charity.save();

    // Fetch user email
    const user = await User.findByPk(charity.UserId);
    if (!user || !user.email) {
      console.warn("User email not found, skipping email");
    } else {
      await sendCharityStatusMail(user.email, charity.name, "approved");
    }

    res.json({ success: true, message: "Charity approved and email sent" });
  } catch (err) {
    console.error("Approval Error:", err);
    res.status(500).json({ success: false, message: "Something went wrong" });
  }
};

const rejectCharity = async (req, res) => {
  try {
    const { id } = req.params;
    const { reason } = req.body;

    const charity = await Charity.findByPk(id);
    if (!charity) return res.status(404).json({ message: "Charity not found" });

    charity.status = "rejected";
    charity.rejectionReason = reason;
    await charity.save();

    // Fetch user email
    const user = await User.findByPk(charity.UserId);
    if (!user || !user.email) {
      console.warn("User email not found, skipping email");
    } else {
      await sendCharityStatusMail(user.email, charity.name, "rejected", reason);
    }

    res.json({ success: true, message: "Charity rejected and email sent" });
  } catch (err) {
    console.error("Rejection Error:", err);
    res.status(500).json({ success: false, message: "Something went wrong" });
  }
};

/* ================= USERS ================= */
const getUsers = async (req, res) => {
  try {
    const users = await User.findAll({
      attributes: ["id", "name", "email", "role"],
      order: [["createdAt", "DESC"]]
    });

    res.json({ success: true, users });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

const blockUser = async (req, res) => {
  try {
    const user = await User.findByPk(req.params.id);
    if (!user)
      return res.status(404).json({ message: "User not found" });

    user.status = "blocked";
    await user.save();

    res.json({
      success: true,
      message: "User blocked"
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};
const adminLogin = async (req, res) => {
  try {
    const { email, password } = req.body;

    // basic validation
    if (!email || !password) {
      return res.status(400).json({ message: "Email and password required" });
    }

    const admin = await User.findOne({
      where: { email, role: "admin" }
    });

    if (!admin) {
      return res.status(401).json({ message: "Invalid admin" });
    }

    // password check (plain for now)
    if (password !== admin.password) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    const token = jwt.sign(
      { id: admin.id, role: "admin" },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    return res.json({ token });

  } catch (error) {
    console.error("Admin login error:", error);
    return res.status(500).json({
      message: "Server error during admin login"
    });
  }
};


module.exports = {
  dashboard,
  pendingCharities,
  approveCharity,
  rejectCharity,
  getUsers,
  blockUser,
  adminLogin
};

