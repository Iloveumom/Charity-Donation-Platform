const User = require("../models/User");
const fs = require("fs");
const path = require("path");
const getProfile = async (req, res) => {
    try {
       const user = await User.findByPk(req.user.id, {
    attributes: { exclude: ["password"] } // 
});

        if (!user) {
            return res.status(404).json({ success: false, message: "User not found" });
        }

        res.json({ success: true, data: user.get({ plain: true }) });
    } catch (err) {
        console.error("Error fetching profile:", err);
        res.status(500).json({ success: false, message: "Server error" });
    }
};

const updateprofile = async (req, res) => {
    try {
        const userId = req.user.id; // JWT middleware se aayega
        const { name, email, dob, city, phone, gender, profession, address } = req.body;

        if (!name || !email) return res.status(400).json({ success: false, message: "Name & Email required" });

        const user = await User.findByPk(userId);
        if (!user) return res.status(404).json({ success: false, message: "User not found" });

        // Update text fields
        user.name = name;
        user.email = email;
        user.dob = dob || user.dob;
        user.city = city || user.city;
        user.phone = phone || user.phone;
        user.gender = gender || user.gender;
        user.profession = profession || user.profession;
        user.address = address || user.address;

        // Update image
        if (req.file) {
            if (user.profileImage) {
                const oldImage = path.join(__dirname, "../uploads", user.profileImage);
                if (fs.existsSync(oldImage)) fs.unlinkSync(oldImage);
            }
            user.profileImage ="/uploads/"+req.file.filename;
        }

        await user.save();

        const userData = user.get({ plain: true });
        delete userData.password;      
        res.json({ success: true, data: userData });

    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: "Server error" });
    }
};

module.exports={getProfile,updateprofile} ;