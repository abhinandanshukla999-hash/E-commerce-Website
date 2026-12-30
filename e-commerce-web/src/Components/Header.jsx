
import { Search, ShoppingCart, UserRound } from "lucide-react";
import { Link } from "react-router-dom";


export default function Header({ search, setSearch, cartCount, onCartClick }) {
  return (
    <header className="sticky top-0 z-40 border-b bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-4">
        <Link to="/" className="text-3xl font-black tracking-tight">
          UNI<span className="text-orange-500">CORN.</span>
        </Link>

        <div className="hidden w-1/3 items-center rounded-full bg-gray-100 px-4 py-3 md:flex">
          <Search size={18} className="text-gray-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search your favorite products..."
            className="ml-3 w-full bg-transparent text-sm outline-none"
          />
        </div>

        <div className="flex items-center gap-3">
          <Link
            to="/profile"
            className="rounded-full p-3 hover:bg-orange-50"
          >
            <UserRound size={21} />
          </Link>

          <button
            onClick={onCartClick}
            className="relative flex items-center gap-2 rounded-full bg-gray-950 px-5 py-3 text-white hover:bg-orange-500"
          >
            <ShoppingCart size={19} />
            <span className="hidden text-sm font-semibold sm:block">Cart</span>
            <span className="absolute -right-2 -top-2 rounded-full bg-orange-500 px-2 py-1 text-xs">
              {cartCount}
            </span>
          </button>

        </div>
      </div>

      <div className="px-5 pb-3 md:hidden">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search products..."
          className="w-full rounded-full bg-gray-100 px-5 py-3 text-sm outline-none"
        />
      </div>
    </header >
  );
}
