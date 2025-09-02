
require("dotenv").config();
const stripe = require("stripe")(process.env.STRIPE_SECRET_KEY);
const userModel = require("../models/user_models");

const handleSingleCheckout = async (req, res) => {
  try {
    const productId = req.params.id;

    const user = await userModel.findById(req.user._id).populate("cart");
    const product = user.cart.find(item => item._id.toString() === productId);

    if (!product) {
      return res.status(404).send("Product not found in cart");
    }

    const price = Number(product.price);
    const discount = Number(product.discount) || 0;
    const platformFee = 20;
    const itemTotal = (price - discount) + platformFee;

    const session = await stripe.checkout.sessions.create({
      line_items: [
        {
          price_data: {
            currency: "inr",
            product_data: {
              name: product.name,
            },
            unit_amount: Math.round(itemTotal * 100), // paise
          },
          quantity: 1,
        },
      ],
      mode: "payment",
        success_url: `http://localhost:3000/checkout/complete?session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `http://localhost:3000/checkout/cancel`,

      customer_email: user.email,
    });

    res.redirect(session.url);
  } catch (error) {
    console.error("Stripe Checkout Error:", error);
    res.status(500).send("Internal Server Error");
  }
};

const handleSuccess = async (req, res) => {
  try {
    const [session, lineItems] = await Promise.all([
      stripe.checkout.sessions.retrieve(req.query.session_id, {
        expand: ["payment_intent.payment_method"],
      }),
      stripe.checkout.sessions.listLineItems(req.query.session_id),
    ]);

    res.render("success", { session, lineItems });
  } catch (err) {
    console.error("Error fetching session:", err);
    res.status(500).send("Internal Server Error");
  }
};

const handleCancel = (req, res) => {
  res.redirect("/cart");
};

module.exports = {
  handleSingleCheckout,
  handleSuccess,
  handleCancel,
};
