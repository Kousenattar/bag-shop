const express = require("express")
const router = express.Router();
const productModel = require("../models/product_mdels");
const userModel = require("../models/user_models");
const js = require("../public/javascript/j")

const isLogin = require("../mildlewares/isLogIn");


router.get("/", function (req, res) {
    let error = req.flash("error");

    res.render("index", { error, isLogin: false });
});


router.get("/shop", isLogin, async function (req, res) {
    try {

        let products = await productModel.find();
        products = products.map(product => {
            if (product.image) {
                product.imageBase64 = product.image.toString('base64');
            }
            return product;
        });
        let success = req.flash("success")
        console.log(success)
        res.render("shop", { success, products });
    } catch (err) {
        console.error("Error fetching products:", err);
        req.flash("error", "There was an issue loading the products. Please try again later.");
        let success = req.flash("success")
        res.redirect("/", { success });
    }
})
router.get("/addCart/:id", isLogin, async function (req, res) {
    const productId = req.params.id;
    let user = await userModel.findOne({ email: req.user.email });


    // Add the product to the cart
    user.cart.push(productId);
    await user.save();


    req.flash("success", "Product added to cart");
    res.redirect("/shop");


});




router.get("/cart", isLogin, async function (req, res) {
    let user = await userModel.findOne({ email: req.user.email }).populate("cart");

    // create a new array with breakdown for each item
    let cartWithBreakdown = user.cart.map(item => {
        const price = Number(item.price);
        const discount = Number(item.discount);
        const platformFee = 20;   // if per-product, keep here

        const itemTotal = (price - discount) + platformFee;

        return {
            ...item._doc,        // keep original product fields (name, etc.)
            itemTotal,           // final price for this item
            price, 
            discount,
            platformFee
        };
    });

    res.render("cart", { user, cart: cartWithBreakdown });
});



router.get("/delete/:productId", isLogin, async function (req, res) {
    const productId = req.params.productId;  
    
    try {
        
        let user = await userModel.findOne({ email: req.user.email });
        
       
        await userModel.updateOne(
            { _id: user._id },
            { $pull: { cart: productId } }
        );

       
        res.redirect("/cart");
    } catch (error) {
        console.error("Error deleting product from cart:", error);
        res.status(500).send("Error deleting product from cart.");
    }
});

router.get("/buy/:id",async function(req,res){
    
    
})

router.get("/account", isLogin, async function(req, res) {
    try {
        let user = await userModel.findOne({ email: req.user.email });
        if (!user) return res.status(404).send("User not found");
      
        
        res.render("account", { user });
    } catch (error) {
        console.error("Error fetching user:", error);
        res.status(500).send("Internal Server Error");
    }
});







module.exports = router;