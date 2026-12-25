
import React, { useState } from "react";
import {
  ShoppingBag,
  ShoppingCart,
  Heart,
  Search,
  Menu,
  X,
  User,
} from "lucide-react";

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState("");
  const error={};

  const navLinks = [
    "Home",
    "Shop",
    "Categories",
    "Deals",
    "Contact",
  ];

  
  if(search===""||search.length>10){
    error.message="Length must be less than 10 char's"
  }

  return (
    <nav className="bg-pink-950 text-white shadow-xl">
      <div className="max-w-7xl mx-auto px-5 py-4">

        <div className="flex items-center justify-between gap-6">

          
          <div className="flex items-center gap-2">
            <ShoppingBag size={30} className="text-indigo-400" />
            <h1 className="text-2xl font-bold">
              UNIVERSE
            </h1>
          </div>

          
          <div className="hidden md:flex items-center bg-white rounded-lg px-3 py-2 w-1/3">
            <Search size={20} className="text-gray-500" />
            <input
              type="text"
              placeholder="eg. Shirts, T-shirts, Mobiles and many more"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full outline-none px-2 text-gray-800"
            />
            {<p className="text-red-500 font-md ">`${error.message} || ""`</p>}
          </div>

          
          <div className="hidden lg:flex items-center gap-7">
            {navLinks.map((link) => (
              <a
                key={link}
                href="#"
                className="hover:text-blue-400/200 transition"
              >
                {link}
              </a>
            ))}
          </div>

          
          <div className="flex items-center gap-5">
            <Heart className="cursor-pointer hover:text-red-400" />
            <ShoppingCart className="cursor-pointer hover:text-indigo-400" />
            <User className="cursor-pointer hover:text-indigo-400" />

            <button
              onClick={() => setIsOpen(!isOpen)}
              className="lg:hidden"
            >
              {isOpen ? <X /> : <Menu />}
            </button>
          </div>
        </div>

        
        <div className="md:hidden mt-4 flex bg-white rounded-lg px-3 py-2">
          <Search size={20} className="text-gray-500" />
          <input
            type="text"
            placeholder="Search products..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full outline-none px-2 text-gray-800"
          />
        </div>

        
        {isOpen && (
          <div className="lg:hidden mt-4 flex flex-col gap-4 border-t border-gray-700 pt-4">
            {navLinks.map((link) => (
              <a
                key={link}
                href="#"
                onClick={() => setIsOpen(false)}
                className="hover:text-indigo-400"
              >
                {link}
              </a>
            ))}
          </div>
        )}

      </div>
    </nav>
  );
};

export default Navbar;
