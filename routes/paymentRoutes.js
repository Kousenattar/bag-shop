// routes/cart.js
const express = require("express");
const { handleSingleCheckout, handleSuccess, handleCancel } = require("../controlers/PaymentControler");
const isLogin = require("../mildlewares/isLogIn");

const router = express.Router();

router.get("/complete", handleSuccess);
router.get("/cancel", handleCancel);
router.get("/:id", isLogin, handleSingleCheckout);

module.exports = router;
