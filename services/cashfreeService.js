const { Cashfree } = require("cashfree-pg");
require("dotenv").config();
const cashfree = new Cashfree(
  Cashfree.SANDBOX,
  process.env.CASHFREE_API_KEY,
  process.env.CASHFREE_SECRET_KEY
);
const generateSession = async ({
  orderId,
  amount,
  user
}) => {
  try {
    const expiryDate = new Date(Date.now() + 60 * 60 * 1000); // 1 hour
    const formattedExpiry = expiryDate.toISOString();

    const request = {
      order_id: orderId,
      order_amount: Number(amount),
      order_currency: "INR",

      customer_details: {
        customer_id: user.id.toString(),
        customer_email: user.email,
        customer_phone: user.phone || "9999999999"
      },
      order_meta: {
        return_url: `${process.env.BASE_URL}api/donations/verify/${orderId}`,
        payment_methods: "cc,dc,upi"
      },

      order_expiry_date: formattedExpiry
    };

    const response = await cashfree.PGCreateOrder(request);

    return response.data.payment_session_id;

  } catch (error) {
    console.error("Cashfree session error:", error.message);
    throw new Error("Cashfree session generation failed");
  }
};

/**
 * Verify Payment Status (used after redirect / webhook)
 */
const paymentVerification = async (orderId) => {
  try {
    const response = await cashfree.PGFetchOrder(orderId);

    /*
      order_status:
      PAID
      ACTIVE
      FAILED
      CANCELLED
    */

    return response.data;

  } catch (error) {
    throw new Error("Cashfree payment verification failed");
  }
};

module.exports = {
  generateSession,
  paymentVerification
};