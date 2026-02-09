const User = require("./User");
const Charity = require("./Charity");
const Donation = require("./Donation");
const Project = require("./Project");

/* ========== USER RELATIONS ========== */

User.hasMany(Donation);
Donation.belongsTo(User);

User.hasMany(Charity);
Charity.belongsTo(User);

/* ========== CHARITY RELATIONS ========== */

Charity.hasMany(Project);
Project.belongsTo(Charity);

Charity.hasMany(Donation);
Donation.belongsTo(Charity);

// Project -> Donation
Project.hasMany(Donation);
Donation.belongsTo(Project);

module.exports = {
  User,
  Charity,
  Donation,
  Project
};