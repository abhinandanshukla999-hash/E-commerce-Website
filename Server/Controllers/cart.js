const Cart = require("../Modules/cart");

// ADD PRODUCT TO CART
const addToCart = async (req, res) => {
  try {
    const userId = req.user._id;
    const {
      productId,
      title = "Product",
      image = "",
      price = 0,
      quantity = 1,
    } = req.body;

    const id = String(productId ?? "").trim();
    const qty = Number(quantity);
    const unitPrice = Number(price);

    if (!id || !Number.isInteger(qty) || qty < 1) {
      return res.status(400).json({
        success: false,
        message: "Valid productId and quantity are required",
      });
    }

    if (!Number.isFinite(unitPrice) || unitPrice < 0) {
      return res.status(400).json({
        success: false,
        message: "Valid product price is required",
      });
    }

    let cart = await Cart.findOne({ userId });

    if (!cart) {
      cart = new Cart({
        userId,
        items: [],
      });
    }

    const itemIndex = cart.items.findIndex(
      (item) => String(item.productId) === id
    );

    if (itemIndex > -1) {
      cart.items[itemIndex].quantity += qty;
      if (title) cart.items[itemIndex].title = String(title);
      if (image) cart.items[itemIndex].image = String(image);
      cart.items[itemIndex].price = unitPrice;
    } else {
      cart.items.push({
        productId: id,
        title: String(title || "Product"),
        image: String(image || ""),
        quantity: qty,
        price: unitPrice,
      });
    }

    cart.totalPrice = cart.items.reduce(
      (total, item) => total + item.price * item.quantity,
      0
    );

    await cart.save();

    return res.status(200).json({
      success: true,
      message: "Product added to cart",
      cart,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// GET USER CART
const getCart = async (req, res) => {
  try {
    const userId = req.user._id;
    const cart = await Cart.findOne({ userId });

    if (!cart) {
      return res.status(200).json({
        success: true,
        cart: { userId, items: [], totalPrice: 0 },
      });
    }

    return res.status(200).json({
      success: true,
      cart,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// UPDATE PRODUCT QUANTITY
const updateCart = async (req, res) => {
  try {
    const userId = req.user._id;
    const productId = String(req.params.productId ?? "").trim();
    const quantity = Number(req.body.quantity);

    if (!Number.isInteger(quantity) || quantity < 1) {
      return res.status(400).json({
        success: false,
        message: "Quantity must be a positive integer",
      });
    }

    const cart = await Cart.findOne({ userId });
    if (!cart) {
      return res.status(404).json({
        success: false,
        message: "Cart not found",
      });
    }

    const item = cart.items.find(
      (i) => String(i.productId) === productId
    );

    if (!item) {
      return res.status(404).json({
        success: false,
        message: "Product not found in cart",
      });
    }

    item.quantity = quantity;
    cart.totalPrice = cart.items.reduce(
      (total, i) => total + i.price * i.quantity,
      0
    );

    await cart.save();

    return res.status(200).json({
      success: true,
      message: "Cart updated successfully",
      cart,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// REMOVE PRODUCT FROM CART
const removeFromCart = async (req, res) => {
  try {
    const userId = req.user._id;
    const productId = String(req.params.productId ?? "").trim();

    const cart = await Cart.findOne({ userId });
    if (!cart) {
      return res.status(404).json({
        success: false,
        message: "Cart not found",
      });
    }

    cart.items = cart.items.filter(
      (item) => String(item.productId) !== productId
    );

    cart.totalPrice = cart.items.reduce(
      (total, item) => total + item.price * item.quantity,
      0
    );

    await cart.save();

    return res.status(200).json({
      success: true,
      message: "Product removed from cart",
      cart,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  addToCart,
  getCart,
  updateCart,
  removeFromCart,
};
