
import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer className="mt-16 bg-gray-950 text-white">
      <div className="mx-auto grid max-w-7xl gap-10 px-6 py-14 md:grid-cols-3">
        <div>
          <h2 className="text-3xl font-black">
            UNI<span className="text-orange-500">CORN.</span>
          </h2>
          <p className="mt-4 max-w-xs text-sm leading-7 text-gray-400">
            Your one-stop destination for quality products and
            an amazing shopping experience.
          </p>
        </div>

        <div>
          <h3 className="font-bold">Quick Links</h3>
          <div className="mt-4 flex flex-col gap-3 text-sm text-gray-400">
            <Link to="/">Home</Link>
            <Link to="/products">Products</Link>
            <Link to="/orders">Orders</Link>
            <Link to="/profile">My Account</Link>
          </div>
        </div>

        <div>
          <h3 className="font-bold">Customer Support</h3>
          <p className="mt-4 text-sm text-gray-400">
            Email: abhinandanshukla555@gmail.com
          </p>
          
        </div>
      </div>

      <div className="border-t border-gray-800 py-5 text-center text-xs text-gray-500">
        © 2026 UNICORN. All rights reserved.
      </div>
    </footer>
  );
}
