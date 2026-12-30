const Order = require("../Modules/buyProduct");
const Cart = require("../Modules/cart");

const placeOrder = async (req, res) => {
  try {
    const userId = req.user._id;
    const { items, shippingAddress } = req.body;

    // Require delivery address fields
    const requiredFields = [
      "name",
      "email",
      "phone",
      "address",
      "city",
      "state",
      "postalCode",
      "country",
    ];

    for (const field of requiredFields) {
      if (!shippingAddress?.[field]?.toString().trim()) {
        return res.status(400).json({
          success: false,
          message: `${field} is required.`,
        });
      }
    }

    // Read items from the user's cart if available, else fall back to submitted items
    const cart = await Cart.findOne({ userId });
    const sourceItems =
      cart && Array.isArray(cart.items) && cart.items.length > 0
        ? cart.items
        : items;

    if (!Array.isArray(sourceItems) || sourceItems.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Your cart is empty.",
      });
    }

    const savedItems = sourceItems.map((item) => ({
      productId: String(item.productId),
      title: String(item.title || "Product"),
      image: item.image || "",
      price: Number(item.price),
      quantity: Number(item.quantity),
    }));

    const subtotal = savedItems.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0
    );
    const shipping = subtotal === 0 || subtotal >= 5000 ? 0 : 99;
    const total = subtotal + shipping;

    const order = await Order.create({
      user: userId,
      items: savedItems,
      shippingAddress: {
        name: shippingAddress.name.toString().trim(),
        email: shippingAddress.email.toString().trim(),
        phone: shippingAddress.phone.toString().trim(),
        address: shippingAddress.address.toString().trim(),
        city: shippingAddress.city.toString().trim(),
        state: shippingAddress.state.toString().trim(),
        postalCode: shippingAddress.postalCode.toString().trim(),
        country: shippingAddress.country.toString().trim(),
      },
      paymentMethod: "COD",
      paymentStatus: "Pending",
      orderStatus: "Placed",
      subtotal,
      shipping,
      total,
    });

    // Clear cart after saving order
    if (cart) {
      cart.items = [];
      cart.totalPrice = 0;
      await cart.save();
    }

    return res.status(201).json({
      success: true,
      message: "Order placed successfully!",
      order,
    });
  } catch (error) {
    console.error("Place order error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to place your order.",
      error: error.message,
    });
  }
};

// GET USER ORDER HISTORY
const getMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({
      user: req.user._id,
    }).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      orders,
    });
  } catch (error) {
    console.error("Get orders error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to fetch orders.",
    });
  }
};

module.exports = { placeOrder, getMyOrders };
