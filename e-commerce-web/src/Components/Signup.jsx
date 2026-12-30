
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { LoaderCircle } from "lucide-react";
import api from "../Services/api";

export default function Signup({ onSignupSuccess }) {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: ""
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  const handleSignup = async (e) => {
    e.preventDefault();

    try {
      setLoading(true);
      setError("");
      setSuccess("");

      await api.post("/register", form);

      setSuccess("Account created successfully!");

      if (onSignupSuccess) {
        await onSignupSuccess();
      }

      setTimeout(() => {
        navigate("/");
      }, 900);

    } catch (err) {
      console.error(err);

      setError(
        err.response?.data?.message ||
        "Registration failed. Please try again."
      );

    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-[75vh] items-center justify-center bg-[#faf9f6] px-5 py-12">

      <form
        onSubmit={handleSignup}
        className="w-full max-w-md rounded-3xl bg-white p-8 shadow-xl"
      >

        <h1 className="text-3xl font-black">
          Create Account
        </h1>

        <p className="mt-2 text-sm text-gray-500">
          Join the Shopora community.
        </p>

        {error && (
          <p className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-600">
            {error}
          </p>
        )}

        {success && (
          <p className="mt-4 rounded-xl bg-green-50 p-3 text-sm text-green-600">
            {success}
          </p>
        )}

        {[
          {
            name: "name",
            label: "Full name",
            placeholder: "Your full name",
            type: "text"
          },
          {
            name: "email",
            label: "Email address",
            placeholder: "you@example.com",
            type: "email"
          },
          {
            name: "password",
            label: "Password",
            placeholder: "Create password",
            type: "password"
          }
        ].map((field) => (
          <div key={field.name} className="mt-5">

            <label className="text-sm font-semibold">
              {field.label}
            </label>

            <input
              required
              type={field.type}
              name={field.name}
              minLength={
                field.name === "password" ? 6 : undefined
              }
              value={form[field.name]}
              onChange={handleChange}
              placeholder={field.placeholder}
              className="mt-2 w-full rounded-xl border p-4 outline-none focus:border-orange-500"
            />

          </div>
        ))}

        <button
          disabled={loading}
          className="mt-7 flex w-full items-center justify-center gap-2 rounded-full bg-gray-950 py-4 font-bold text-white hover:bg-orange-500 disabled:opacity-60"
        >
          {loading ? (
            <>
              <LoaderCircle size={20} className="animate-spin" />
              Creating account...
            </>
          ) : (
            "Create Account"
          )}
        </button>

        <p className="mt-6 text-center text-sm text-gray-500">
          Already registered?{" "}
          <Link
            to="/login"
            className="font-bold text-orange-500"
          >
            Login
          </Link>
        </p>

      </form>
    </div>
  );
}