import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  ShoppingBag,
  Trash2,
  Plus,
  Minus,
  LoaderCircle,
  ArrowLeft,
  ShoppingCart,
  PackageCheck
} from "lucide-react";

import api from "../Services/api";

const formatPrice = (price) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0
  }).format(price || 0);

export default function Cart({ onCartChange }) {
  const navigate = useNavigate();

  const [cart, setCart] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const [removingId, setRemovingId] = useState(null);
  const [error, setError] = useState("");

  // Normalize backend cart response
  const normalizeCart = (data) => {
    const items =
      data?.cart?.items ??
      data?.items ??
      data?.cart ??
      [];

    if (!Array.isArray(items)) return [];

    return items.map((item) => ({
      ...item,
      productId:
        item.productId ??
        item.product?._id ??
        item.product?.id ??
        item._id,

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

      price: Number(
        item.price ?? item.product?.price ?? 0
      ),

      quantity: Number(item.quantity ?? 1)
    }));
  };

  // FETCH CART
  const fetchCart = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/user/getCart");

      console.log("CART DATA:", response.data);

      const normalized = normalizeCart(response.data);
      setCart(normalized);
      onCartChange?.(normalized);

    } catch (err) {
      if (err.response?.status === 401 || err.response?.status === 403) {
        navigate("/login", { replace: true, state: { from: "/cart" } });
        return;
      }

      console.error("FETCH CART ERROR:", err);

      setError(
        err.response?.data?.message ||
        "Unable to load your cart. Please login first."
      );

    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCart();
  }, []);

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

      if (
        response.data?.items ||
        response.data?.cart?.items
      ) {
        const normalized = normalizeCart(response.data);
        setCart(normalized);
        onCartChange?.(normalized);
      } else {
        await fetchCart();
      }

    } catch (err) {
      if (err.response?.status === 401 || err.response?.status === 403) {
        navigate("/login", { replace: true, state: { from: "/cart" } });
        return;
      }

      console.error("UPDATE ERROR:", err);

      setError(
        err.response?.data?.message ||
        "Unable to update product quantity."
      );

    } finally {
      setUpdatingId(null);
    }
  };

  // REMOVE PRODUCT
  const removeProduct = async (productId) => {
    try {
      setRemovingId(productId);
      setError("");

      await api.delete(
        `/user/remove/${encodeURIComponent(productId)}`
      );

      await fetchCart();

    } catch (err) {
      if (err.response?.status === 401 || err.response?.status === 403) {
        navigate("/login", { replace: true, state: { from: "/cart" } });
        return;
      }

      console.error("REMOVE ERROR:", err);

      setError(
        err.response?.data?.message ||
        "Unable to remove product."
      );

    } finally {
      setRemovingId(null);
    }
  };

  // CALCULATE TOTALS
  const subtotal = cart.reduce(
    (total, item) =>
      total + item.price * item.quantity,
    0
  );

  const cartCount = cart.reduce(
    (total, item) => total + item.quantity,
    0
  );

  const shipping =
    subtotal === 0 || subtotal >= 5000 ? 0 : 99;

  const total = subtotal + shipping;

  // LOADING SCREEN
  if (loading) {
    return (
      <div className="flex min-h-[65vh] flex-col items-center justify-center">

        <LoaderCircle
          size={45}
          className="animate-spin text-orange-500"
        />

        <h2 className="mt-5 text-lg font-bold">
          Loading your cart...
        </h2>

        <p className="mt-2 text-sm text-gray-400">
          Please wait while we fetch your products.
        </p>

      </div>
    );
  }

  // EMPTY CART
  if (cart.length === 0 && !error) {
    return (
      <div className="flex min-h-[65vh] flex-col items-center justify-center px-5 text-center">

        <div className="flex h-28 w-28 items-center justify-center rounded-full bg-orange-50">
          <ShoppingCart
            size={50}
            className="text-orange-500"
          />
        </div>

        <h1 className="mt-7 text-3xl font-black">
          Your cart is empty!
        </h1>

        <p className="mt-3 max-w-md text-sm leading-7 text-gray-500">
          Looks like you haven't added anything to your
          shopping cart yet. Explore our collection and
          find something you love.
        </p>

        <button
          onClick={() => navigate("/products")}
          className="mt-7 flex items-center gap-2 rounded-full bg-gray-950 px-8 py-4 font-bold text-white hover:bg-orange-500"
        >
          <ShoppingBag size={19} />
          Start Shopping
        </button>

      </div>
    );
  }

  return (
    <main className="mx-auto min-h-[70vh] max-w-7xl px-5 py-12">

      {/* PAGE HEADER */}
      <div className="mb-10">

        <button
          onClick={() => navigate("/products")}
          className="mb-5 flex items-center gap-2 text-sm font-semibold text-gray-500 hover:text-orange-500"
        >
          <ArrowLeft size={17} />
          Continue Shopping
        </button>

        <h1 className="text-3xl font-black sm:text-4xl">
          Shopping Cart
          <span className="text-orange-500">.</span>
        </h1>

        <p className="mt-2 text-sm text-gray-500">
          You have {cartCount} items in your shopping cart.
        </p>

      </div>

      {error && (
        <div className="mb-6 rounded-xl bg-red-50 p-4 text-sm text-red-600">
          {error}
        </div>
      )}

      <div className="grid gap-8 lg:grid-cols-3">

        {/* CART PRODUCTS */}
        <div className="space-y-5 lg:col-span-2">

          {cart.map((item) => (
            <div
              key={item.productId}
              className="flex flex-col gap-5 rounded-2xl bg-white p-5 shadow-sm sm:flex-row sm:items-center"
            >

              {/* PRODUCT IMAGE */}
              <div className="flex h-32 w-full items-center justify-center rounded-xl bg-gray-50 sm:w-32">
                <img
                  src={item.image}
                  alt={item.title}
                  className="h-full w-full object-contain p-3"
                  onError={(e) => {
                    e.currentTarget.src =
                      "https://placehold.co/300x300?text=Product";
                  }}
                />
              </div>

              {/* PRODUCT DETAILS */}
              <div className="min-w-0 flex-1">

                <h3 className="line-clamp-2 text-lg font-bold">
                  {item.title}
                </h3>

                <p className="mt-2 text-lg font-black text-orange-500">
                  {formatPrice(item.price)}
                </p>

                <p className="mt-1 text-xs text-gray-400">
                  In stock shopping item
                </p>

              </div>

              {/* QUANTITY AND REMOVE */}
              <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end">

                <div className="flex items-center gap-4 rounded-full bg-gray-100 px-4 py-3">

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
                    className="disabled:opacity-40"
                  >
                    <Minus size={16} />
                  </button>

                  {updatingId === item.productId ? (
                    <LoaderCircle
                      size={17}
                      className="animate-spin text-orange-500"
                    />
                  ) : (
                    <span className="font-bold">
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
                    className="disabled:opacity-40"
                  >
                    <Plus size={16} />
                  </button>

                </div>

                <p className="font-black">
                  {formatPrice(item.price * item.quantity)}
                </p>

                <button
                  disabled={removingId === item.productId}
                  onClick={() => removeProduct(item.productId)}
                  className="flex items-center gap-2 text-sm font-semibold text-red-400 hover:text-red-600"
                >
                  {removingId === item.productId ? (
                    <LoaderCircle
                      size={16}
                      className="animate-spin"
                    />
                  ) : (
                    <Trash2 size={16} />
                  )}

                  Remove
                </button>

              </div>

            </div>
          ))}

        </div>

        {/* ORDER SUMMARY */}
        <aside className="h-fit rounded-3xl bg-white p-7 shadow-sm">

          <h2 className="text-xl font-black">
            Order Summary
          </h2>

          <div className="mt-7 space-y-5">

            <div className="flex justify-between text-sm text-gray-500">
              <span>Subtotal ({cartCount} items)</span>
              <span>{formatPrice(subtotal)}</span>
            </div>

            <div className="flex justify-between text-sm text-gray-500">
              <span>Shipping</span>

              <span className="font-semibold text-green-600">
                {shipping === 0
                  ? "FREE"
                  : formatPrice(shipping)}
              </span>
            </div>

            <div className="flex justify-between border-t pt-5 text-xl font-black">
              <span>Total</span>
              <span>{formatPrice(total)}</span>
            </div>

          </div>

          <div className="mt-6 flex items-center gap-3 rounded-xl bg-green-50 p-4">

            <PackageCheck
              size={23}
              className="text-green-600"
            />

            <p className="text-xs font-semibold text-green-700">
              {shipping === 0
                ? "Congratulations! You qualify for free shipping."
                : `Add ${formatPrice(5000 - subtotal)} more for free shipping.`}
            </p>

          </div>

          <button
            onClick={() => navigate("/checkout")}
            className="mt-7 flex w-full items-center justify-center gap-2 rounded-full bg-orange-500 py-4 font-bold text-white transition hover:bg-orange-600"
          >
            Proceed to Checkout
          </button>

          <p className="mt-4 text-center text-xs text-gray-400">
            Secure checkout experience
          </p>

        </aside>

      </div>

    </main>
  );
}