import { useEffect, useState } from "react";
import { ArrowRight, Truck, ShieldCheck, RefreshCw, Sparkles } from "lucide-react";
import Products from "./Products";
import api from "../Services/api";

export default function Dashboard({ search, onAddToCart, onBuyNow }) {
  const [userName, setUserName] = useState("");

  useEffect(() => {
    let active = true;

    const loadUser = async () => {
      try {
        const response = await api.get("/user/profile");
        const user = response.data?.user || response.data;
        const name = user?.name || user?.username || "";
        if (active && name && name !== "Guest User" && user?.email !== "guest@local.store") {
          setUserName(name);
        }
      } catch {
        // Ignore profile load errors on home screen
      }
    };

    loadUser();

    return () => {
      active = false;
    };
  }, []);

  const welcomeText = userName
    ? `Welcome back, ${userName}!`
    : "Welcome to our store!";

  return (
    <main>
      <section className="mx-auto max-w-7xl px-5 pt-8">
        <div className="relative flex min-h-[450px] items-center overflow-hidden rounded-[30px] bg-[#eee8df]">
          <div className="relative z-10 max-w-xl px-8 py-16 md:px-14">
            <div className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-xs font-bold text-orange-500 shadow-sm">
              <Sparkles size={14} />
              <span>{welcomeText}</span>
            </div>

            <span className="ml-2 hidden rounded-full bg-gray-950/90 px-4 py-2 text-xs font-bold uppercase tracking-widest text-white sm:inline-block">
              New collection 2027
            </span>

            <h1 className="mt-7 text-5xl font-black leading-tight md:text-7xl">
              Shop smart.
              <br />
              Live <span className="text-orange-500">better.</span>
            </h1>

            <p className="mt-5 max-w-md text-sm leading-7 text-gray-600">
              {userName
                ? `Happy to see you again, ${userName}. Discover amazing products, exclusive deals and everything you need in one place.`
                : "Discover amazing products, exclusive deals and everything you need in one place."}
            </p>

            <a
              href="#product-list"
              className="mt-8 inline-flex items-center gap-3 rounded-full bg-gray-950 px-7 py-4 font-bold text-white hover:bg-orange-500"
            >
              Explore products <ArrowRight size={18} />
            </a>
          </div>

          <img
            src="https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=1200"
            alt="Shopping store"
            className="absolute inset-0 h-full w-full object-cover object-center opacity-20 md:left-1/2 md:w-1/2 md:opacity-100"
          />
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-5 px-5 py-10 sm:grid-cols-3">
        {[
          { icon: Truck, title: "Free delivery", desc: "On qualifying orders" },
          { icon: ShieldCheck, title: "Secure shopping", desc: "Cash on Delivery available" },
          { icon: RefreshCw, title: "Easy returns", desc: "Hassle-free returns" }
        ].map(({ icon: Icon, title, desc }) => (
          <div key={title} className="flex items-center gap-4 rounded-2xl bg-white p-6 shadow-sm">
            <div className="rounded-xl bg-orange-50 p-4 text-orange-500">
              <Icon size={24} />
            </div>
            <div>
              <h3 className="font-bold">{title}</h3>
              <p className="mt-1 text-xs text-gray-500">{desc}</p>
            </div>
          </div>
        ))}
      </section>

      <div className="mx-auto max-w-7xl px-5">
        <Products search={search} onAddToCart={onAddToCart} onBuyNow={onBuyNow} />
      </div>
    </main>
  );
}
