
import { NavLink } from "react-router-dom";
import {
  Home,
  ShoppingBag,
  Package,
  User,
  LogIn
} from "lucide-react";

const links = [
  { name: "Home", path: "/", icon: Home },
  { name: "Products", path: "/products", icon: ShoppingBag },
  { name: "Orders", path: "/orders", icon: Package },
  { name: "Profile", path: "/profile", icon: User },
  { name: "Login", path: "/login", icon: LogIn }
];

export default function Nav() {
  return (
    <nav className="border-b bg-white">
      <div className="mx-auto flex max-w-7xl gap-8 overflow-x-auto px-5 py-3">
        {links.map(({ name, path, icon: Icon }) => (
          <NavLink
            key={path}
            to={path}
            className={({ isActive }) =>
              `flex shrink-0 items-center gap-2 text-sm font-semibold transition ${
                isActive
                  ? "text-orange-500"
                  : "text-gray-500 hover:text-orange-500"
              }`
            }
          >
            <Icon size={17} />
            {name}
          </NavLink>
        ))}
      </div>
    </nav>
  );
}
