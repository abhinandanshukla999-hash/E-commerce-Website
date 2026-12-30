import { useEffect, useState } from "react";
import axios from "axios";
import {
  ShoppingCart,
  Star,
  LoaderCircle,
  X,
  CheckCircle
} from "lucide-react";

const PRODUCT_APIS = {
  primary: "https://dummyjson.com/products?limit=0",
  secondary: "https://fakestoreapi.com/products",
  beauty: "https://makeup-api.herokuapp.com/api/v1/products.json?brand=maybelline"
};

const USD_TO_INR = 83.5;

const formatPrice = (price) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0
  }).format(price);

const toHttps = (url) => {
  if (!url || typeof url !== "string") return "";
  return url.replace(/^http:\/\//i, "https://");
};

const normalizeDummyJson = (items) =>
  items
    .filter((p) => p && p.title && Number(p.price) > 0)
    .map((p) => ({
      id: `dj-${p.id}`,
      title: String(p.title).trim(),
      description: p.description || "",
      category: String(p.category || "general").replace(/-/g, " ").toLowerCase(),
      price: Number(p.price),
      discountPercentage: Number(p.discountPercentage || 10),
      rating: Number(p.rating || 4.2),
      thumbnail: toHttps(p.thumbnail || p.images?.[0] || "")
    }));

const normalizeFakeStore = (items) =>
  items
    .filter((p) => p && p.title && Number(p.price) > 0)
    .map((p) => ({
      id: `fs-${p.id}`,
      title: String(p.title).trim(),
      description: p.description || "",
      category: String(p.category || "general").toLowerCase(),
      price: Number(p.price),
      discountPercentage: 12,
      rating: Number(p.rating?.rate || 4.3),
      thumbnail: toHttps(p.image || "")
    }));

const normalizeMakeupApi = (items) =>
  items
    .filter((p) => p && p.name && Number(p.price) > 0 && p.image_link)
    .map((p) => ({
      id: `mk-${p.id}`,
      title: String(p.name).trim(),
      description: (p.description || "").replace(/<[^>]*>/g, "").trim(),
      category: String(p.product_type || p.category || "beauty")
        .replace(/_/g, " ")
        .toLowerCase(),
      price: Number(p.price),
      discountPercentage: 15,
      rating: Number(p.rating || 4.4),
      thumbnail: toHttps(p.image_link || "")
    }));

export default function Products({
  search = "",
  onAddToCart = async () => {},
  onBuyNow = async () => {}
}) {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState(["All"]);
  const [category, setCategory] = useState("All");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [selected, setSelected] = useState(null);
  const [addingId, setAddingId] = useState(null);
  const [addedId, setAddedId] = useState(null);

  useEffect(() => {
    const controller = new AbortController();

    const fetchProducts = async () => {
      try {
        setLoading(true);
        setError("");

        const [res1, res2, res3] = await Promise.allSettled([
          axios.get(PRODUCT_APIS.primary, { signal: controller.signal, timeout: 12000 }),
          axios.get(PRODUCT_APIS.secondary, { signal: controller.signal, timeout: 12000 }),
          axios.get(PRODUCT_APIS.beauty, { signal: controller.signal, timeout: 12000 })
        ]);

        let combined = [];

        if (res1.status === "fulfilled" && Array.isArray(res1.value.data?.products)) {
          combined = combined.concat(normalizeDummyJson(res1.value.data.products));
        }

        if (res2.status === "fulfilled" && Array.isArray(res2.value.data)) {
          combined = combined.concat(normalizeFakeStore(res2.value.data));
        }

        if (res3.status === "fulfilled" && Array.isArray(res3.value.data)) {
          combined = combined.concat(normalizeMakeupApi(res3.value.data));
        }

        if (controller.signal.aborted) return;

        if (combined.length === 0) {
          throw new Error("Unable to load products.");
        }

        const seen = new Set();
        const uniqueProducts = combined.filter((p) => {
          const key = p.title.toLowerCase();
          if (seen.has(key)) return false;
          seen.add(key);
          return true;
        });

        setProducts(uniqueProducts);
        setCategories([
          "All",
          ...new Set(uniqueProducts.map((p) => p.category))
        ]);
      } catch (err) {
        if (err.code !== "ERR_CANCELED" && !controller.signal.aborted) {
          console.error("Product API error:", err);
          setError("Unable to fetch products. Please try again.");
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchProducts();

    return () => controller.abort();
  }, []);

  const filteredProducts = products.filter((product) => {
    const query = typeof search === "string" ? search.toLowerCase() : "";
    const matchesSearch =
      (product.title || "").toLowerCase().includes(query) ||
      (product.category || "").toLowerCase().includes(query);

    const matchesCategory =
      category === "All" || product.category === category;

    return matchesSearch && matchesCategory;
  });

  const handleAdd = async (product) => {
    try {
      setAddingId(product.id);
      setAddedId(null);

      // Convert API USD price into INR before storing it.
      const productForCart = {
        productId: String(product.id),
        title: product.title,
        price: Math.round(product.price * USD_TO_INR),
        image: product.thumbnail,
        quantity: 1
      };

      await onAddToCart(productForCart);

      setAddedId(product.id);

      setTimeout(() => setAddedId(null), 2000);
    } catch (err) {
      console.error("Add to cart failed:", err);
    } finally {
      setAddingId(null);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[400px] flex-col items-center justify-center">
        <LoaderCircle
          size={45}
          className="animate-spin text-orange-500"
        />
        <p className="mt-5 font-semibold text-gray-600">
          Fetching products...
        </p>
        <p className="mt-2 text-sm text-gray-400">
          Please wait while we load our collection.
        </p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-3xl bg-white p-12 text-center">
        <h2 className="text-xl font-bold text-red-500">{error}</h2>
        <button
          onClick={() => window.location.reload()}
          className="mt-5 rounded-full bg-gray-950 px-7 py-3 text-white"
        >
          Try again
        </button>
      </div>
    );
  }

  return (
    <section id="product-list" className="py-12">
      <div className="mb-8">
        <p className="text-xs font-bold uppercase tracking-widest text-orange-500">
          Explore our collection
        </p>

        <h2 className="mt-2 text-3xl font-black">
          Trending Products.
        </h2>

        <p className="mt-2 text-sm text-gray-500">
          {filteredProducts.length} products available
        </p>
      </div>

      <div className="mb-8 flex gap-3 overflow-x-auto pb-3">
        {categories.map((item) => (
          <button
            key={item}
            onClick={() => setCategory(item)}
            className={`whitespace-nowrap rounded-full px-5 py-3 text-sm font-semibold capitalize ${
              category === item
                ? "bg-gray-950 text-white"
                : "bg-white text-gray-600 hover:bg-orange-50"
            }`}
          >
            {item}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-4">
        {filteredProducts.map((product) => (
          <article
            key={product.id}
            className="group overflow-hidden rounded-2xl bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-xl"
          >
            <button
              onClick={() => setSelected(product)}
              className="relative flex aspect-square w-full items-center justify-center bg-gray-50 p-5"
            >
              <img
                src={product.thumbnail}
                alt={product.title}
                loading="lazy"
                onError={(e) => {
                  e.currentTarget.src =
                    "https://placehold.co/400x400?text=Product";
                }}
                className="h-full w-full object-contain transition duration-500 group-hover:scale-110"
              />

              <span className="absolute left-3 top-3 rounded-full bg-orange-500 px-3 py-1 text-xs font-bold text-white">
                {Math.round(product.discountPercentage)}% OFF
              </span>
            </button>

            <div className="p-4">
              <p className="text-xs capitalize text-gray-400">
                {product.category}
              </p>

              <h3 className="mt-2 line-clamp-1 font-bold">
                {product.title}
              </h3>

              <div className="mt-2 flex items-center gap-1 text-sm text-amber-500">
                <Star size={14} fill="currentColor" />
                {product.rating.toFixed(1)}
              </div>

              <div className="mt-4 flex items-center justify-between gap-2">
                <span className="font-black">
                  {formatPrice(product.price * USD_TO_INR)}
                </span>

                <button
                  disabled={addingId === product.id}
                  onClick={() => handleAdd(product)}
                  className="flex min-w-12 items-center justify-center rounded-xl bg-gray-950 p-3 text-white hover:bg-orange-500 disabled:opacity-60"
                >
                  {addingId === product.id ? (
                    <LoaderCircle size={18} className="animate-spin" />
                  ) : addedId === product.id ? (
                    <CheckCircle size={18} />
                  ) : (
                    <ShoppingCart size={18} />
                  )}
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>

      {filteredProducts.length === 0 && (
        <p className="py-12 text-center text-gray-500">
          No products found.
        </p>
      )}

      {/* Product Details Modal */}
      {selected && (
        <div
          className="fixed inset-0 z-[80] flex items-center justify-center bg-black/60 p-4"
          onClick={() => setSelected(null)}
        >
          <div
            className="relative grid max-h-[90vh] w-full max-w-3xl gap-7 overflow-y-auto rounded-3xl bg-white p-7 md:grid-cols-2"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setSelected(null)}
              className="absolute right-4 top-4 rounded-full bg-gray-100 p-2"
            >
              <X size={20} />
            </button>

            <div className="flex items-center justify-center rounded-2xl bg-gray-50 p-5">
              <img
                src={selected.thumbnail}
                alt={selected.title}
                onError={(e) => {
                  e.currentTarget.src =
                    "https://placehold.co/400x400?text=Product";
                }}
                className="max-h-80 w-full object-contain"
              />
            </div>

            <div className="flex flex-col justify-center">
              <p className="text-xs font-bold uppercase text-orange-500">
                {selected.category}
              </p>

              <h2 className="mt-3 text-2xl font-black">
                {selected.title}
              </h2>

              <p className="mt-4 text-sm leading-7 text-gray-500">
                {selected.description}
              </p>

              <p className="mt-5 text-3xl font-black">
                {formatPrice(selected.price * USD_TO_INR)}
              </p>

              <button
                disabled={addingId === selected.id}
                onClick={() => handleAdd(selected)}
                className="mt-7 flex items-center justify-center gap-2 rounded-full bg-gray-950 py-4 font-bold text-white hover:bg-orange-500 disabled:opacity-60"
              >
                {addingId === selected.id ? (
                  <LoaderCircle size={20} className="animate-spin" />
                ) : (
                  <ShoppingCart size={20} />
                )}
                Add to cart
              </button>

              <button
                disabled={addingId === selected.id}
                onClick={() => {
                  onBuyNow(selected);
                  setSelected(null);
                }}
                className="mt-3 w-full rounded-full border border-gray-200 py-4 font-bold hover:border-orange-500"
              >
                Buy Now
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
