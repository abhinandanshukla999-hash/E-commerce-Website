import { useCallback, useEffect, useState } from "react";
import { BrowserRouter, Routes, Route, useNavigate } from "react-router-dom";

import {
  ShoppingCart,
  Plus,
  Minus,
  Trash2,
  X,
  LoaderCircle
} from "lucide-react";

import api from "./Services/api";
import Checkout from "./Components/checkout";
import Cart from "./Components/Cart";
import Header from "./Components/Header";
import Nav from "./Components/Nav";
import Dashboard from "./Components/Dashboard";
import Products from "./Components/Products";
import Footer from "./Components/Footer";
import Login from "./Components/Login";
import Signup from "./Components/Signup";
import Orders from "./Components/Orders";
import Profile from "./Components/Profile";

const formatPrice = (price) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0
  }).format(price || 0);

const normalizeCart = (data) => {
  const items =
    data?.cart?.items ??
    data?.items ??
    data?.cart ??
    [];

  return Array.isArray(items)
    ? items.map((item) => ({
        ...item,
        productId: String(
          item.productId ??
            item.product?._id ??
            item.product?.id ??
            item._id
        ),
        title:
          item.title ??
          item.product?.title ??
          item.product?.name ??
          "Product",
        image:
          item.image ??
          item.product?.image ??
          item.product?.thumbnail ??
          "",
        price: Number(item.price ?? item.product?.price ?? 0),
        quantity: Number(item.quantity ?? 1)
      }))
    : [];
};

function Store() {
  const navigate = useNavigate();

  const [search, setSearch] = useState("");
  const [cart, setCart] = useState([]);
  const [userName, setUserName] = useState("");
  const [cartOpen, setCartOpen] = useState(false);
  const [cartLoading, setCartLoading] = useState(false);
  const [updatingId, setUpdatingId] = useState(null);
  const [removingId, setRemovingId] = useState(null);
  const [error, setError] = useState("");

  const redirectToLogin = useCallback(
    (fromPath) => {
      setCartOpen(false);
      setError("");
      navigate("/login", { state: { from: fromPath || "/" } });
    },
    [navigate]
  );

  // Fetch cart & user silently (no error banner when logged out)
  const fetchCart = useCallback(
    async ({ redirectOnUnauth = false } = {}) => {
      try {
        setCartLoading(true);
        const response = await api.get("/user/getCart");
        setCart(normalizeCart(response.data));
        return true;
      } catch (err) {
        const status = err.response?.status;
        if (status === 401 || status === 403) {
          setCart([]);
          setUserName("");
          if (redirectOnUnauth) {
            redirectToLogin("/cart");
          }
          return false;
        }
        console.error("GET CART ERROR:", err);
        setError(
          err.response?.data?.message || "Unable to fetch your cart."
        );
        return false;
      } finally {
        setCartLoading(false);
      }
    },
    [redirectToLogin]
  );

  const loadUserProfile = useCallback(async () => {
    try {
      const response = await api.get("/user/profile");
      const user = response.data?.user || response.data;
      setUserName(user?.name || user?.username || "");
    } catch (err) {
      if (err.response?.status === 401 || err.response?.status === 403) {
        setUserName("");
      }
    }
  }, []);

  useEffect(() => {
    fetchCart();
    loadUserProfile();
  }, [fetchCart, loadUserProfile]);

  const handleAuthSuccess = useCallback(async () => {
    setError("");
    await Promise.all([fetchCart(), loadUserProfile()]);
  }, [fetchCart, loadUserProfile]);

  const openCart = async () => {
    const ok = await fetchCart({ redirectOnUnauth: true });
    if (ok) {
      setCartOpen(true);
    }
  };

  // ADD PRODUCT (redirects to /login if unauthenticated)
  const addToCart = async (product, { openDrawer = true } = {}) => {
    try {
      setError("");

      const response = await api.post("/user/addProduct", {
        productId: String(product.productId),
        title: product.title,
        price: product.price,
        image: product.image,
        quantity: product.quantity || 1
      });

      if (response.data?.items || response.data?.cart?.items) {
        setCart(normalizeCart(response.data));
      } else {
        await fetchCart();
      }

      if (openDrawer) {
        setCartOpen(true);
      }

      return response.data;
    } catch (err) {
      const status = err.response?.status;
      if (status === 401 || status === 403) {
        redirectToLogin(window.location.pathname);
        return null;
      }

      console.error("ADD TO CART ERROR:", err);
      const message =
        err.response?.data?.message || "Unable to add product to cart.";
      setError(message);
      throw err;
    }
  };

  // BUY NOW (redirects to /login if unauthenticated)
  const buyNow = async (product) => {
    try {
      setError("");

      const productForCart = {
        productId: String(product.id),
        title: product.title,
        price: Math.round(product.price * 83.5),
        image: product.thumbnail,
        quantity: 1
      };

      const result = await addToCart(productForCart, { openDrawer: false });
      if (!result) return;

      setCartOpen(false);
      navigate("/checkout", { state: { buyNowItem: productForCart } });
    } catch (err) {
      console.error("Buy now failed:", err);
    }
  };

  // UPDATE QUANTITY
  const updateQuantity = async (productId, quantity) => {
    if (quantity < 1) return;

    try {
      setUpdatingId(productId);
      setError("");

      const response = await api.put(
        `/user/update/${encodeURIComponent(productId)}`,
        { quantity }
      );

      if (response.data?.items || response.data?.cart?.items) {
        setCart(normalizeCart(response.data));
      } else {
        await fetchCart();
      }
    } catch (err) {
      const status = err.response?.status;
      if (status === 401 || status === 403) {
        redirectToLogin("/cart");
        return;
      }

      console.error("UPDATE CART ERROR:", err);
      setError(err.response?.data?.message || "Unable to update cart.");
    } finally {
      setUpdatingId(null);
    }
  };

  // REMOVE PRODUCT
  const removeItem = async (productId) => {
    try {
      setRemovingId(productId);
      setError("");

      const response = await api.delete(
        `/user/remove/${encodeURIComponent(productId)}`
      );

      if (response.data?.items || response.data?.cart?.items) {
        setCart(normalizeCart(response.data));
      } else {
        await fetchCart();
      }
    } catch (err) {
      const status = err.response?.status;
      if (status === 401 || status === 403) {
        redirectToLogin("/cart");
        return;
      }

      console.error("REMOVE CART ERROR:", err);
      setError(err.response?.data?.message || "Unable to remove product.");
    } finally {
      setRemovingId(null);
    }
  };

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = cart.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );
  const shipping = subtotal === 0 || subtotal >= 5000 ? 0 : 99;
  const total = subtotal + shipping;

  return (
    <div className="min-h-screen bg-[#faf9f6] text-gray-900">
      <div className="bg-gray-950 py-2 text-center text-xs font-semibold tracking-widest text-white">
        FREE SHIPPING ON ORDERS OVER ₹5,000
      </div>

      <Header
        search={search}
        setSearch={setSearch}
        cartCount={cartCount}
        onCartClick={openCart}
      />

      <Nav />

      {error && (
        <div className="mx-auto mt-4 flex max-w-7xl justify-between rounded-xl bg-red-50 p-4 text-sm text-red-600">
          {error}
          <button onClick={() => setError("")}>
            <X size={18} />
          </button>
        </div>
      )}

      <Routes>
        <Route
          path="/"
          element={
            <Dashboard
              search={search}
              userName={userName}
              onAddToCart={addToCart}
              onBuyNow={buyNow}
            />
          }
        />

        <Route
          path="/checkout"
          element={<Checkout onOrderPlaced={() => setCart([])} />}
        />

        <Route
          path="/products"
          element={
            <div className="mx-auto max-w-7xl px-5">
              <Products
                search={search}
                onAddToCart={addToCart}
                onBuyNow={buyNow}
              />
            </div>
          }
        />

        <Route path="/orders" element={<Orders />} />

        <Route path="/profile" element={<Profile />} />

        <Route
          path="/login"
          element={<Login onLoginSuccess={handleAuthSuccess} />}
        />

        <Route
          path="/signup"
          element={<Signup onSignupSuccess={handleAuthSuccess} />}
        />

        <Route path="/cart" element={<Cart onCartChange={setCart} />} />

        <Route
          path="*"
          element={
            <div className="py-24 text-center text-2xl font-bold">
              404 - Page not found
            </div>
          }
        />
      </Routes>

      {/* Floating cart */}
      <button
        onClick={openCart}
        className="fixed bottom-7 right-7 z-40 flex items-center gap-2 rounded-full bg-orange-500 px-6 py-4 font-bold text-white shadow-xl hover:bg-orange-600"
      >
        <ShoppingCart size={21} />
        Cart ({cartCount})
      </button>

      {/* Cart drawer */}
      {cartOpen && (
        <div
          className="fixed inset-0 z-[70] bg-black/50"
          onClick={() => setCartOpen(false)}
        >
          <div
            className="absolute right-0 top-0 flex h-full w-full max-w-md flex-col bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b p-6">
              <div>
                <h2 className="text-2xl font-black">Shopping Cart</h2>
                <p className="mt-1 text-xs text-gray-400">
                  {cartCount} items
                </p>
              </div>

              <button
                onClick={() => setCartOpen(false)}
                className="rounded-full bg-gray-100 p-3"
              >
                <X />
              </button>
            </div>

            {cartLoading ? (
              <div className="flex flex-1 flex-col items-center justify-center">
                <LoaderCircle
                  size={40}
                  className="animate-spin text-orange-500"
                />
                <p className="mt-4 text-sm text-gray-500">
                  Loading your cart...
                </p>
              </div>
            ) : cart.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center">
                <ShoppingCart size={50} className="text-gray-200" />
                <p className="mt-4 font-bold">Your cart is empty!</p>
                <button
                  onClick={() => setCartOpen(false)}
                  className="mt-5 rounded-full bg-gray-950 px-6 py-3 text-white"
                >
                  Continue shopping
                </button>
              </div>
            ) : (
              <>
                <div className="flex-1 space-y-5 overflow-y-auto p-6">
                  {cart.map((item) => (
                    <div
                      key={item.productId}
                      className="flex gap-4 border-b pb-5"
                    >
                      <img
                        src={item.image}
                        alt={item.title}
                        className="h-24 w-24 rounded-xl bg-gray-50 object-contain p-2"
                      />

                      <div className="min-w-0 flex-1">
                        <h3 className="line-clamp-2 text-sm font-bold">
                          {item.title}
                        </h3>

                        <p className="mt-2 font-black">
                          {formatPrice(item.price)}
                        </p>

                        <div className="mt-3 flex items-center justify-between">
                          <div className="flex items-center gap-3 rounded-full bg-gray-100 px-3 py-2">
                            <button
                              disabled={
                                item.quantity <= 1 ||
                                updatingId === item.productId
                              }
                              onClick={() =>
                                updateQuantity(
                                  item.productId,
                                  item.quantity - 1
                                )
                              }
                            >
                              <Minus size={15} />
                            </button>

                            {updatingId === item.productId ? (
                              <LoaderCircle
                                size={15}
                                className="animate-spin"
                              />
                            ) : (
                              <span className="text-sm font-bold">
                                {item.quantity}
                              </span>
                            )}

                            <button
                              disabled={updatingId === item.productId}
                              onClick={() =>
                                updateQuantity(
                                  item.productId,
                                  item.quantity + 1
                                )
                              }
                            >
                              <Plus size={15} />
                            </button>
                          </div>

                          <button
                            disabled={removingId === item.productId}
                            onClick={() => removeItem(item.productId)}
                            className="text-red-400 hover:text-red-600"
                          >
                            {removingId === item.productId ? (
                              <LoaderCircle
                                size={18}
                                className="animate-spin"
                              />
                            ) : (
                              <Trash2 size={18} />
                            )}
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="border-t p-6">
                  <div className="flex justify-between text-sm text-gray-500">
                    <span>Subtotal</span>
                    <span>{formatPrice(subtotal)}</span>
                  </div>

                  <div className="mt-3 flex justify-between text-sm text-gray-500">
                    <span>Shipping</span>
                    <span>
                      {shipping === 0 ? "FREE" : formatPrice(shipping)}
                    </span>
                  </div>

                  <div className="mt-4 flex justify-between border-t pt-4 text-lg font-black">
                    <span>Total</span>
                    <span>{formatPrice(total)}</span>
                  </div>

                  <button
                    onClick={() => {
                      setCartOpen(false);
                      navigate("/checkout");
                    }}
                    className="mt-6 w-full rounded-full bg-orange-500 py-4 font-bold text-white hover:bg-orange-600"
                  >
                    Proceed to checkout
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Store />
    </BrowserRouter>
  );
}
