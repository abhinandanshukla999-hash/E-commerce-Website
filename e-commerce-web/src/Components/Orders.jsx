
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import {
  Package,
  LoaderCircle,
  ShoppingBag,
  MapPin
} from "lucide-react";

import api from "../Services/api";

const formatPrice = (price) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0
  }).format(price || 0);

export default function Orders() {
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        setLoading(true);

        const response = await api.get("/user/orders");

        setOrders(response.data.orders || []);

      } catch (err) {
        if (err.response?.status === 401 || err.response?.status === 403) {
          navigate("/login", { replace: true, state: { from: "/orders" } });
          return;
        }

        console.error(err);

        setError(
          err.response?.data?.message ||
          "Unable to fetch your orders."
        );

      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, [navigate]);

  if (loading) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center">
        <LoaderCircle
          size={40}
          className="animate-spin text-orange-500"
        />
        <p className="mt-4 text-gray-500">
          Fetching your orders...
        </p>
      </div>
    );
  }

  return (
    <main className="mx-auto min-h-[65vh] max-w-5xl px-5 py-14">

      <h1 className="text-3xl font-black">
        My Orders<span className="text-orange-500">.</span>
      </h1>

      <p className="mt-2 text-sm text-gray-500">
        Track your Shopora purchases.
      </p>

      {error && (
        <p className="mt-6 rounded-xl bg-red-50 p-4 text-sm text-red-600">
          {error}
        </p>
      )}

      {!error && orders.length === 0 && (
        <div className="mt-12 rounded-3xl bg-white p-12 text-center">

          <Package
            size={55}
            className="mx-auto text-orange-400"
          />

          <h2 className="mt-5 text-xl font-black">
            No orders yet
          </h2>

          <p className="mt-2 text-sm text-gray-500">
            Your purchases will appear here.
          </p>

          <Link
            to="/products"
            className="mt-7 inline-block rounded-full bg-gray-950 px-7 py-4 font-bold text-white"
          >
            Start Shopping
          </Link>

        </div>
      )}

      <div className="mt-8 space-y-6">

        {orders.map((order) => (
          <div
            key={order._id}
            className="rounded-3xl bg-white p-6 shadow-sm"
          >

            <div className="flex flex-wrap items-center justify-between gap-4 border-b pb-5">

              <div>
                <p className="text-xs text-gray-400">
                  ORDER ID
                </p>

                <h3 className="mt-1 font-bold">
                  {order._id}
                </h3>

                <p className="mt-2 text-xs text-gray-400">
                  {new Date(order.createdAt).toLocaleDateString("en-IN")}
                </p>
              </div>

              <div className="rounded-full bg-green-50 px-4 py-2 text-xs font-bold text-green-600">
                {order.orderStatus}
              </div>

            </div>

            <div className="mt-5 space-y-4">

              {order.items.map((item, index) => (
                <div
                  key={`${order._id}-${index}`}
                  className="flex items-center gap-4"
                >

                  <img
                    src={item.image}
                    alt={item.title}
                    className="h-16 w-16 rounded-xl bg-gray-50 object-contain p-2"
                  />

                  <div className="min-w-0 flex-1">
                    <h4 className="line-clamp-1 text-sm font-bold">
                      {item.title}
                    </h4>

                    <p className="mt-1 text-xs text-gray-400">
                      Quantity: {item.quantity}
                    </p>
                  </div>

                  <span className="text-sm font-bold">
                    {formatPrice(item.price * item.quantity)}
                  </span>

                </div>
              ))}

            </div>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t pt-5">

              <div className="flex items-center gap-2 text-sm text-gray-500">
                <MapPin size={17} />
                {order.shippingAddress.city},{" "}
                {order.shippingAddress.state}
              </div>

              <div className="text-lg font-black">
                {formatPrice(order.total)}
              </div>

            </div>

            <p className="mt-3 text-xs font-semibold text-orange-500">
              Payment: Cash on Delivery · {order.paymentStatus}
            </p>

          </div>
        ))}

      </div>

    </main>
  );
}