import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

import {
  ArrowLeft,
  MapPin,
  Package,
  Truck,
  ShieldCheck,
  LoaderCircle,
  CheckCircle,
  ShoppingBag,
  Home,
  Briefcase,
  PlusCircle
} from "lucide-react";

import api from "../Services/api";

const formatPrice = (price) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0
  }).format(price || 0);

const QUICK_LOCATIONS = [
  {
    id: "home",
    label: "Home Delivery",
    icon: Home,
    address: "123 Main Street, Near City Park",
    city: "Lucknow",
    state: "Uttar Pradesh",
    postalCode: "226001",
    country: "India"
  },
  {
    id: "office",
    label: "Office / Work",
    icon: Briefcase,
    address: "4th Floor, Tech Plaza, Sector 62",
    city: "Noida",
    state: "Uttar Pradesh",
    postalCode: "201309",
    country: "India"
  }
];

export default function Checkout({ onOrderPlaced }) {
  const navigate = useNavigate();
  const location = useLocation();
  const buyNowItem = location.state?.buyNowItem || null;

  const [loading, setLoading] = useState(true);
  const [placingOrder, setPlacingOrder] = useState(false);

  const [cart, setCart] = useState([]);
  const [error, setError] = useState("");
  const [orderSuccess, setOrderSuccess] = useState(null);

  const [savedLocations, setSavedLocations] = useState([]);
  const [selectedLocationId, setSelectedLocationId] = useState("custom");

  const [delivery, setDelivery] = useState({
    name: "",
    email: "",
    phone: "",
    address: "",
    city: "",
    state: "",
    postalCode: "",
    country: "India"
  });

  // LOAD PROFILE AND CART
  useEffect(() => {
    const loadCheckout = async () => {
      try {
        setLoading(true);
        setError("");

        const [profileResult, cartResult] = await Promise.allSettled([
          api.get("/user/profile"),
          api.get("/user/getCart")
        ]);

        const isUnauth = (result) =>
          result.status === "rejected" &&
          (result.reason?.response?.status === 401 ||
            result.reason?.response?.status === 403);

        if (isUnauth(profileResult) || isUnauth(cartResult)) {
          navigate("/login", { replace: true, state: { from: "/checkout" } });
          return;
        }

        let profileUser = {};
        if (profileResult.status === "fulfilled") {
          profileUser =
            profileResult.value.data.user ||
            profileResult.value.data ||
            {};
        }

        const profileAddress =
          typeof profileUser.address === "string"
            ? profileUser.address
            : profileUser.address?.street || "";

        const builtLocations = [];
        if (profileAddress && (profileUser.city || profileUser.state)) {
          builtLocations.push({
            id: "profile",
            label: "Saved Profile Address",
            icon: MapPin,
            name: profileUser.name || "",
            email: profileUser.email || "",
            phone: profileUser.phone || "",
            address: profileAddress,
            city: profileUser.city || "",
            state: profileUser.state || "",
            postalCode: profileUser.postalCode || "",
            country: profileUser.country || "India"
          });
        }
        builtLocations.push(...QUICK_LOCATIONS);
        setSavedLocations(builtLocations);

        const defaultLoc = builtLocations.find((l) => l.id === "profile");
        if (defaultLoc) {
          setSelectedLocationId("profile");
        }

        setDelivery({
          name: profileUser.name || "",
          email: profileUser.email || "",
          phone: profileUser.phone || "",
          address: profileAddress,
          city: profileUser.city || "",
          state: profileUser.state || "",
          postalCode: profileUser.postalCode || "",
          country: profileUser.country || "India"
        });

        let normalizedItems = [];
        if (cartResult.status === "fulfilled") {
          const cartData = cartResult.value.data;
          const items =
            cartData?.cart?.items ??
            cartData?.items ??
            cartData?.cart ??
            [];

          normalizedItems = Array.isArray(items)
            ? items.map((item) => ({
                ...item,
                productId: String(
                  item.productId ??
                    item.product?._id ??
                    item.product?.id ??
                    item._id
                ),
                title:
                  item.title ?? item.product?.title ?? "Product",
                image:
                  item.image ??
                  item.product?.image ??
                  item.product?.thumbnail ??
                  "",
                price: Number(item.price ?? item.product?.price ?? 0),
                quantity: Number(item.quantity || 1)
              }))
            : [];
        }

        if (normalizedItems.length === 0 && buyNowItem) {
          normalizedItems = [buyNowItem];
        }

        setCart(normalizedItems);
      } catch (err) {
        console.error("Checkout loading error:", err);
        setError(
          err.response?.data?.message ||
            "Unable to load checkout details. Please try again."
        );
      } finally {
        setLoading(false);
      }
    };

    loadCheckout();
  }, [buyNowItem]);

  // SELECT A DELIVERY LOCATION OPTION
  const handleSelectLocation = (loc) => {
    setSelectedLocationId(loc.id);
    if (loc.id === "custom") {
      return;
    }

    setDelivery((prev) => ({
      ...prev,
      name: loc.name || prev.name,
      email: loc.email || prev.email,
      phone: loc.phone || prev.phone,
      address: loc.address,
      city: loc.city,
      state: loc.state,
      postalCode: loc.postalCode,
      country: loc.country || "India"
    }));
  };

  // UPDATE DELIVERY DETAILS
  const handleChange = (e) => {
    const { name, value } = e.target;
    setDelivery((previous) => ({
      ...previous,
      [name]: value
    }));
  };

  // CALCULATE TOTAL
  const subtotal = cart.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );
  const shipping = subtotal === 0 || subtotal >= 5000 ? 0 : 99;
  const total = subtotal + shipping;

  // PLACE ORDER (ALWAYS COD)
  const handlePlaceOrder = async (e) => {
    e.preventDefault();

    try {
      setPlacingOrder(true);
      setError("");

      if (!cart.length) {
        setError("Your cart is empty.");
        return;
      }

      const orderData = {
        items: cart.map((item) => ({
          productId: String(item.productId),
          title: item.title,
          image: item.image,
          price: item.price,
          quantity: item.quantity
        })),
        shippingAddress: {
          name: delivery.name,
          email: delivery.email,
          phone: delivery.phone,
          address: delivery.address,
          city: delivery.city,
          state: delivery.state,
          postalCode: delivery.postalCode,
          country: delivery.country
        },
        paymentMethod: "COD",
        subtotal,
        shipping,
        total
      };

      const response = await api.post("/user/placeOrder", orderData);

      setOrderSuccess(response.data.order || response.data);
      setCart([]);
      onOrderPlaced?.();
    } catch (err) {
      if (err.response?.status === 401 || err.response?.status === 403) {
        navigate("/login", { replace: true, state: { from: "/checkout" } });
        return;
      }

      console.error("PLACE ORDER ERROR:", err);
      setError(
        err.response?.data?.message ||
          "Unable to place your order. Please try again."
      );
    } finally {
      setPlacingOrder(false);
    }
  };

  // LOADING
  if (loading) {
    return (
      <div className="flex min-h-[65vh] flex-col items-center justify-center">
        <LoaderCircle
          size={45}
          className="animate-spin text-orange-500"
        />
        <p className="mt-4 font-semibold text-gray-500">
          Preparing your checkout...
        </p>
      </div>
    );
  }

  // SUCCESS SCREEN
  if (orderSuccess) {
    return (
      <div className="flex min-h-[75vh] items-center justify-center px-5">
        <div className="w-full max-w-lg rounded-3xl bg-white p-9 text-center shadow-xl">
          <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-green-50">
            <CheckCircle size={55} className="text-green-500" />
          </div>

          <h1 className="mt-7 text-3xl font-black">Order Placed!</h1>

          <p className="mt-3 text-sm leading-7 text-gray-500">
            Thank you for shopping with Shopora. Your order has been
            successfully received.
          </p>

          <div className="mt-7 rounded-2xl bg-gray-50 p-5 text-left">
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Order ID</span>
              <span className="font-bold">
                {orderSuccess._id || orderSuccess.orderId || "Confirmed"}
              </span>
            </div>

            <div className="mt-4 flex justify-between text-sm">
              <span className="text-gray-500">Delivery Location</span>
              <span className="font-bold">
                {orderSuccess.shippingAddress?.city || delivery.city},{" "}
                {orderSuccess.shippingAddress?.state || delivery.state}
              </span>
            </div>

            <div className="mt-4 flex justify-between text-sm">
              <span className="text-gray-500">Payment</span>
              <span className="font-bold text-green-600">
                Cash on Delivery (COD)
              </span>
            </div>

            <div className="mt-4 flex justify-between text-sm">
              <span className="text-gray-500">Amount</span>
              <span className="font-black">
                {formatPrice(orderSuccess.total ?? total)}
              </span>
            </div>
          </div>

          <button
            onClick={() => navigate("/orders")}
            className="mt-7 w-full rounded-full bg-orange-500 py-4 font-bold text-white hover:bg-orange-600"
          >
            View My Orders
          </button>

          <button
            onClick={() => navigate("/products")}
            className="mt-3 w-full rounded-full border py-4 font-bold hover:bg-gray-50"
          >
            Continue Shopping
          </button>
        </div>
      </div>
    );
  }

  // EMPTY CART
  if (!cart.length && !error) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center">
        <ShoppingBag size={55} className="text-orange-400" />
        <h2 className="mt-5 text-2xl font-black">No items to checkout</h2>
        <button
          onClick={() => navigate("/products")}
          className="mt-6 rounded-full bg-gray-950 px-7 py-3 font-bold text-white"
        >
          Browse Products
        </button>
      </div>
    );
  }

  const inputClass =
    "mt-2 w-full rounded-xl border border-gray-200 bg-gray-50 p-4 text-sm outline-none focus:border-orange-500 focus:bg-white";

  return (
    <main className="min-h-screen bg-[#faf9f6] px-5 py-12">
      <div className="mx-auto max-w-7xl">
        {/* HEADER */}
        <button
          onClick={() => navigate("/cart")}
          className="mb-7 flex items-center gap-2 text-sm font-semibold text-gray-500 hover:text-orange-500"
        >
          <ArrowLeft size={18} />
          Back to Cart
        </button>

        <div className="mb-10">
          <p className="text-xs font-bold uppercase tracking-widest text-orange-500">
            Almost there!
          </p>

          <h1 className="mt-2 text-3xl font-black sm:text-4xl">
            Select Delivery Location
            <span className="text-orange-500">.</span>
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            Choose where your order should be delivered.
          </p>
        </div>

        {error && (
          <div className="mb-6 rounded-xl bg-red-50 p-4 text-sm text-red-600">
            {error}
          </div>
        )}

        <form
          onSubmit={handlePlaceOrder}
          className="grid gap-8 lg:grid-cols-3"
        >
          {/* LEFT SECTION */}
          <div className="space-y-7 lg:col-span-2">
            {/* QUICK DELIVERY LOCATION PICKER */}
            <section className="rounded-3xl bg-white p-7 shadow-sm">
              <div className="mb-6 flex items-center gap-3">
                <div className="rounded-xl bg-orange-50 p-3 text-orange-500">
                  <MapPin size={23} />
                </div>
                <div>
                  <h2 className="text-xl font-black">
                    Choose Delivery Location
                  </h2>
                  <p className="text-xs text-gray-400">
                    Pick a saved location or enter a new address below.
                  </p>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                {savedLocations.map((loc) => {
                  const Icon = loc.icon;
                  const active = selectedLocationId === loc.id;
                  return (
                    <button
                      type="button"
                      key={loc.id}
                      onClick={() => handleSelectLocation(loc)}
                      className={`rounded-2xl border-2 p-4 text-left transition ${
                        active
                          ? "border-orange-500 bg-orange-50"
                          : "border-gray-200 bg-gray-50 hover:border-orange-300"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <Icon
                          size={20}
                          className={
                            active ? "text-orange-500" : "text-gray-500"
                          }
                        />
                        {active && (
                          <CheckCircle size={18} className="text-orange-500" />
                        )}
                      </div>
                      <p className="mt-3 text-sm font-bold">{loc.label}</p>
                      <p className="mt-1 line-clamp-2 text-xs text-gray-500">
                        {loc.address}, {loc.city}
                      </p>
                    </button>
                  );
                })}

                <button
                  type="button"
                  onClick={() =>
                    handleSelectLocation({ id: "custom" })
                  }
                  className={`rounded-2xl border-2 p-4 text-left transition ${
                    selectedLocationId === "custom"
                      ? "border-orange-500 bg-orange-50"
                      : "border-gray-200 bg-gray-50 hover:border-orange-300"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <PlusCircle
                      size={20}
                      className={
                        selectedLocationId === "custom"
                          ? "text-orange-500"
                          : "text-gray-500"
                      }
                    />
                    {selectedLocationId === "custom" && (
                      <CheckCircle size={18} className="text-orange-500" />
                    )}
                  </div>
                  <p className="mt-3 text-sm font-bold">New Address</p>
                  <p className="mt-1 text-xs text-gray-500">
                    Type your custom delivery location below
                  </p>
                </button>
              </div>
            </section>

            {/* DELIVERY DETAILS FORM */}
            <section className="rounded-3xl bg-white p-7 shadow-sm">
              <div className="mb-7 flex items-center gap-3">
                <div className="rounded-xl bg-orange-50 p-3 text-orange-500">
                  <MapPin size={23} />
                </div>

                <div>
                  <h2 className="text-xl font-black">Delivery Address</h2>
                  <p className="text-xs text-gray-400">
                    Confirm where your order should be delivered.
                  </p>
                </div>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label className="text-sm font-bold">Full Name *</label>
                  <input
                    required
                    name="name"
                    value={delivery.name}
                    onChange={handleChange}
                    className={inputClass}
                    placeholder="Full name"
                  />
                </div>

                <div>
                  <label className="text-sm font-bold">Phone Number *</label>
                  <input
                    required
                    type="tel"
                    name="phone"
                    value={delivery.phone}
                    onChange={handleChange}
                    className={inputClass}
                    placeholder="Phone number"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="text-sm font-bold">Email Address *</label>
                  <input
                    required
                    type="email"
                    name="email"
                    value={delivery.email}
                    onChange={handleChange}
                    className={inputClass}
                    placeholder="Email address"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="text-sm font-bold">
                    Complete Address *
                  </label>
                  <textarea
                    required
                    rows={3}
                    name="address"
                    value={delivery.address}
                    onChange={handleChange}
                    className={inputClass}
                    placeholder="House number, street, landmark..."
                  />
                </div>

                <div>
                  <label className="text-sm font-bold">City *</label>
                  <input
                    required
                    name="city"
                    value={delivery.city}
                    onChange={handleChange}
                    className={inputClass}
                    placeholder="City"
                  />
                </div>

                <div>
                  <label className="text-sm font-bold">State *</label>
                  <input
                    required
                    name="state"
                    value={delivery.state}
                    onChange={handleChange}
                    className={inputClass}
                    placeholder="State"
                  />
                </div>

                <div>
                  <label className="text-sm font-bold">Postal Code *</label>
                  <input
                    required
                    name="postalCode"
                    value={delivery.postalCode}
                    onChange={handleChange}
                    className={inputClass}
                    placeholder="Postal code"
                  />
                </div>

                <div>
                  <label className="text-sm font-bold">Country *</label>
                  <input
                    required
                    name="country"
                    value={delivery.country}
                    onChange={handleChange}
                    className={inputClass}
                  />
                </div>
              </div>
            </section>

            {/* PAYMENT METHOD - LOCKED TO COD */}
            <section className="rounded-3xl bg-white p-7 shadow-sm">
              <div className="flex items-center gap-3">
                <div className="rounded-xl bg-green-50 p-3 text-green-600">
                  <ShieldCheck size={23} />
                </div>

                <div>
                  <h2 className="text-xl font-black">Payment Method</h2>
                  <p className="text-xs text-gray-400">
                    Choose how you want to pay.
                  </p>
                </div>
              </div>

              <div className="mt-6 flex items-center gap-4 rounded-2xl border-2 border-orange-500 bg-orange-50 p-5">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white text-orange-500">
                  <Truck size={26} />
                </div>

                <div className="flex-1">
                  <h3 className="font-black">Cash on Delivery (COD)</h3>
                  <p className="mt-1 text-xs text-gray-500">
                    Pay when your order arrives at your selected location.
                  </p>
                </div>

                <CheckCircle size={24} className="text-orange-500" />
              </div>

              <p className="mt-4 text-xs text-gray-400">
                Cash on Delivery is currently the default payment option.
              </p>
            </section>

            {/* ORDER ITEMS */}
            <section className="rounded-3xl bg-white p-7 shadow-sm">
              <div className="mb-6 flex items-center gap-3">
                <div className="rounded-xl bg-orange-50 p-3 text-orange-500">
                  <Package size={23} />
                </div>

                <div>
                  <h2 className="text-xl font-black">Your Items</h2>
                  <p className="text-xs text-gray-400">
                    Review products before confirming.
                  </p>
                </div>
              </div>

              <div className="space-y-5">
                {cart.map((item) => (
                  <div
                    key={item.productId}
                    className="flex items-center gap-4 border-b border-gray-100 pb-5 last:border-0"
                  >
                    <img
                      src={item.image}
                      alt={item.title}
                      onError={(e) => {
                        e.currentTarget.src =
                          "https://placehold.co/300x300?text=Product";
                      }}
                      className="h-20 w-20 rounded-xl bg-gray-50 object-contain p-2"
                    />

                    <div className="min-w-0 flex-1">
                      <h3 className="line-clamp-2 text-sm font-bold">
                        {item.title}
                      </h3>
                      <p className="mt-2 text-xs text-gray-400">
                        Quantity: {item.quantity}
                      </p>
                    </div>

                    <p className="font-black">
                      {formatPrice(item.price * item.quantity)}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          </div>

          {/* RIGHT ORDER SUMMARY */}
          <aside className="h-fit rounded-3xl bg-white p-7 shadow-sm">
            <h2 className="text-xl font-black">Order Summary</h2>

            <div className="mt-7 space-y-5">
              <div className="flex justify-between text-sm text-gray-500">
                <span>Subtotal</span>
                <span>{formatPrice(subtotal)}</span>
              </div>

              <div className="flex justify-between text-sm text-gray-500">
                <span>Shipping</span>
                <span>
                  {shipping === 0 ? "FREE" : formatPrice(shipping)}
                </span>
              </div>

              <div className="border-t pt-5">
                <div className="flex justify-between text-xl font-black">
                  <span>Total</span>
                  <span>{formatPrice(total)}</span>
                </div>
              </div>
            </div>

            <div className="mt-7 rounded-xl bg-green-50 p-4">
              <div className="flex items-center gap-2 text-green-700">
                <ShieldCheck size={19} />
                <span className="text-sm font-bold">
                  Cash on Delivery (COD)
                </span>
              </div>

              <p className="mt-2 text-xs leading-5 text-green-700">
                You will pay in cash when the delivery arrives.
              </p>
            </div>

            <button
              type="submit"
              disabled={placingOrder || cart.length === 0}
              className="mt-7 flex w-full items-center justify-center gap-2 rounded-full bg-orange-500 py-4 font-bold text-white hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {placingOrder ? (
                <>
                  <LoaderCircle size={20} className="animate-spin" />
                  Placing Order...
                </>
              ) : (
                "Confirm & Place Order"
              )}
            </button>

            <p className="mt-4 text-center text-xs text-gray-400">
              By confirming, you agree to place this order using COD.
            </p>
          </aside>
        </form>
      </div>
    </main>
  );
}
