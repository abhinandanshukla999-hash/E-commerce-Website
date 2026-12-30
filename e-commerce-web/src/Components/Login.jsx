
import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { LoaderCircle, ShoppingBag } from "lucide-react";
import api from "../Services/api";

export default function Login({ onLoginSuccess }) {
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from || "/";

  const [form, setForm] = useState({
    email: "",
    password: ""
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  const handleLogin = async (e) => {
    e.preventDefault();

    try {
      setLoading(true);
      setError("");

      await api.post("/login", form);

      if (onLoginSuccess) {
        await onLoginSuccess();
      }

      navigate(redirectTo, { replace: true });

    } catch (err) {
      console.error("Login error:", err);

      setError(
        err.response?.data?.message ||
        "Unable to login. Please check your credentials."
      );

    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-[75vh] items-center justify-center bg-[#faf9f6] px-5 py-12">

      <form
        onSubmit={handleLogin}
        className="w-full max-w-md rounded-3xl bg-white p-8 shadow-xl"
      >

        <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-orange-50 text-orange-500">
          <ShoppingBag size={28} />
        </div>

        <h1 className="text-3xl font-black">
          Welcome back!
        </h1>

        <p className="mt-2 text-sm text-gray-500">
          Login to your  account.
        </p>

        {error && (
          <div className="mt-5 rounded-xl bg-red-50 p-3 text-sm text-red-600">
            {error}
          </div>
        )}

        <label className="mt-7 block text-sm font-semibold">
          Email address
        </label>

        <input
          required
          type="email"
          name="email"
          value={form.email}
          onChange={handleChange}
          placeholder="you@example.com"
          className="mt-2 w-full rounded-xl border p-4 outline-none focus:border-orange-500"
        />

        <label className="mt-5 block text-sm font-semibold">
          Password
        </label>

        <input
          required
          type="password"
          name="password"
          value={form.password}
          onChange={handleChange}
          placeholder="Enter password"
          className="mt-2 w-full rounded-xl border p-4 outline-none focus:border-orange-500"
        />

        <button
          type="submit"
          disabled={loading}
          className="mt-7 flex w-full items-center justify-center gap-2 rounded-full bg-gray-950 py-4 font-bold text-white hover:bg-orange-500 disabled:opacity-60"
        >
          {loading ? (
            <>
              <LoaderCircle size={20} className="animate-spin" />
              Logging in...
            </>
          ) : (
            "Login"
          )}
        </button>

        <p className="mt-6 text-center text-sm text-gray-500">
          Don't have an account?{" "}
          <Link
            to="/signup"
            className="font-bold text-orange-500"
          >
            Sign up
          </Link>
        </p>

      </form>
    </div>
  );
}