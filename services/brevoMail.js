const SibApiV3Sdk = require("sib-api-v3-sdk");
require("dotenv").config();

let defaultClient = SibApiV3Sdk.ApiClient.instance;
let apiKey = defaultClient.authentications["api-key"];
apiKey.apiKey = process.env.SENDIN_API_KEY;

const apiInstance = new SibApiV3Sdk.TransactionalEmailsApi();

const sendCharityStatusMail = async (toEmail, charityName, status, reason = "") => {
  try {
     if (!toEmail) throw new Error("Recipient email is required");
    if (!charityName) throw new Error("Charity name is required");
    const isApproved = status === "approved";
    const subject = isApproved 
      ? "Your Charity Has Been Approved" 
      : "Your Charity Has Been Rejected";

    const htmlContent = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin:auto; padding:20px; border:1px solid #ddd; border-radius:8px; background-color:#f9f9f9;">
        <h2 style="color: ${isApproved ? "#4CAF50" : "#e74c3c"};">
          ${isApproved ? "Congratulations!" : "Oops!"}
        </h2>
        <p>Dear User,</p>
        <p>Your charity <strong>${charityName}</strong> has been <strong>${status}</strong>.</p>
        ${!isApproved && reason ? `<p>Reason for rejection: ${reason}</p>` : ""}
        <a href="${process.env.BASE_URL}/charity.html" 
          style="display:inline-block; padding:10px 20px; margin-top:20px; background-color:${isApproved ? "#4CAF50" : "#e74c3c"}; color:white; text-decoration:none; border-radius:5px;">
          Go to Profile
        </a>
        <p style="font-size:12px; color:#888; margin-top:10px;">This is an automated message from ${process.env.APP_NAME}</p>
      </div>
    `;

    const response = await apiInstance.sendTransacEmail({
      sender: { email: "jtndrbhatia93@gmail.com", name: process.env.APP_NAME || "Charity Platform" },
      to: [{ email: toEmail }],
      subject,
      htmlContent
    });

    console.log(`Charity ${status} email sent to ${toEmail}`);
    return response;

  } catch (err) {
    console.error("Email Error:", err.message);
    throw new Error("Failed to send charity status email");
  }
};

const sendDonationConfirmationMail = async (toEmail, donorName, projectName, amount) => {
  try {
    if (!toEmail) throw new Error("Recipient email is required");

    const htmlContent = `
      <div style="font-family: Arial,sans-serif; max-width:600px; margin:auto; padding:20px; border:1px solid #ddd; border-radius:8px; background-color:#f9f9f9;">
        <h2 style="color:#4CAF50;">Thank You for Your Donation!</h2>
        <p>Dear ${donorName},</p>
        <p>We have received your donation of <strong>₹${amount}</strong> for the project: <strong>${projectName}</strong>.</p>
        <p>Your contribution is helping us make a real difference!</p>
        <a href="${process.env.BASE_URL}/profile.html" 
           style="display:inline-block; padding:10px 20px; margin-top:20px; background-color:#4CAF50; color:white; text-decoration:none; border-radius:5px;">
          Go to Your Profile
        </a>
        <p style="font-size:12px; color:#888; margin-top:10px;">This is an automated message from ${process.env.APP_NAME || "Charity Platform"}</p>
      </div>
    `;

    const response = await apiInstance.sendTransacEmail({
      sender: { email: "jtndrbhatia93@gmail.com", name: process.env.APP_NAME || "Charity Platform" },
      to: [{ email: toEmail }],
      subject: "Donation Confirmation - Thank You for Your Support!",
      htmlContent
    });

    console.log(`Donation confirmation email sent to ${toEmail}`);
    return response;

  } catch (err) {
    console.error("Donation Mail Error:", err.response?.body || err.message);
    throw new Error("Failed to send donation confirmation email");
  }
};
module.exports = { sendCharityStatusMail, sendDonationConfirmationMail };