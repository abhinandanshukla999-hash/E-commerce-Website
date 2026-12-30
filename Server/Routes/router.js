const express = require("express");
const router = express.Router();
const {
  login,
  logout,
  registerUser,
  getProfile,
  updateUser,
  deleteUser,
} = require("../Controllers/register");
const { authMiddleware } = require("../Middlewares/auth");
const {
  addToCart,
  getCart,
  updateCart,
  removeFromCart,
} = require("../Controllers/cart");
const { placeOrder, getMyOrders } = require("../Controllers/orderController");

router.post("/register", registerUser);
router.post("/login", login);
router.post("/logout", logout);

router.get("/user/profile", authMiddleware, getProfile);
router.put("/user/profileUpdate", authMiddleware, updateUser);
router.delete("/user/deleteAccount", authMiddleware, deleteUser);

router.get("/user/getCart", authMiddleware, getCart);
router.delete("/user/remove/:productId", authMiddleware, removeFromCart);
router.put("/user/update/:productId", authMiddleware, updateCart);
router.post("/user/addProduct", authMiddleware, addToCart);

router.post("/user/placeOrder", authMiddleware, placeOrder);
router.get("/user/orders", authMiddleware, getMyOrders);

module.exports = { router };
