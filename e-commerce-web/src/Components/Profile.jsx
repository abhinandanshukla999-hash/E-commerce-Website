
import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  UserRound,
  Camera,
  Save,
  LoaderCircle,
  Trash2,
  MapPin,
  Mail,
  Phone,
  CheckCircle,
  ArrowLeft
} from "lucide-react";

import api from "../Services/api";

export default function Profile() {
  const navigate = useNavigate();
  const fileRef = useRef(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const [profileImage, setProfileImage] = useState("");
  const [imageFile, setImageFile] = useState(null);

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    address: "",
    city: "",
    state: "",
    postalCode: "",
    country: "India"
  });

  // FETCH EXISTING USER DETAILS
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await api.get("/user/profile");

        const user = response.data.user || response.data;

        setForm({
          name: user.name || "",
          email: user.email || "",
          phone: user.phone || "",
          address: user.address || "",
          city: user.city || "",
          state: user.state || "",
          postalCode: user.postalCode || "",
          country: user.country || "India"
        });

        setProfileImage(user.profilePicture || "");

      } catch (err) {
        if (err.response?.status === 401 || err.response?.status === 403) {
          navigate("/login", { replace: true, state: { from: "/profile" } });
          return;
        }

        console.error("Profile fetch error:", err);

        setError(
          err.response?.data?.message ||
          "Unable to load profile information."
        );

      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [navigate]);

  // INPUT CHANGE
  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value
    }));
  };

  // PROFILE IMAGE CHANGE
  const handleImageChange = (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Please select a valid image.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Image size must be less than 5MB.");
      return;
    }

    setError("");
    setMessage("");

    setImageFile(file);

    const reader = new FileReader();
    reader.onloadend = () => {
      if (typeof reader.result === "string") {
        setProfileImage(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  // SAVE PROFILE
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setError("");
      setMessage("");

      const payload = {
        ...form,
        ...(imageFile ? { profilePicture: profileImage } : {})
      };

      const response = await api.put(
        "/user/profileUpdate",
        payload
      );

      // Update image with the permanent backend URL.
      const updatedUser =
        response.data.user || response.data;

      if (updatedUser.profilePicture) {
        setProfileImage(updatedUser.profilePicture);
      }

      setImageFile(null);

      setMessage(
        response.data.message ||
        "Your profile has been updated successfully!"
      );

    } catch (err) {
      if (err.response?.status === 401 || err.response?.status === 403) {
        navigate("/login", { replace: true, state: { from: "/profile" } });
        return;
      }

      console.error("Profile update error:", err);

      setError(
        err.response?.data?.message ||
        "Unable to update your profile."
      );

    } finally {
      setSaving(false);
    }
  };

  // DELETE ACCOUNT
  const handleDelete = async () => {
    const confirmed = window.confirm(
      "Are you sure? Your account will be permanently deleted."
    );

    if (!confirmed) return;

    try {
      setDeleting(true);
      setError("");

      await api.delete("/user/deleteAccount");

      navigate("/login");

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to delete account."
      );

    } finally {
      setDeleting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[65vh] flex-col items-center justify-center">

        <LoaderCircle
          size={45}
          className="animate-spin text-orange-500"
        />

        <p className="mt-4 font-semibold text-gray-500">
          Loading your profile...
        </p>

      </div>
    );
  }

  const inputClass =
    "mt-2 w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-4 text-sm outline-none transition focus:border-orange-500 focus:bg-white";

  return (
    <main className="min-h-screen bg-[#faf9f6] px-5 py-12">

      <div className="mx-auto max-w-5xl">

        {/* HEADER */}
        <button
          onClick={() => navigate("/")}
          className="mb-7 flex items-center gap-2 text-sm font-semibold text-gray-500 hover:text-orange-500"
        >
          <ArrowLeft size={18} />
          Back to Home
        </button>

        <div className="mb-9">

          <p className="text-xs font-bold uppercase tracking-widest text-orange-500">
            Account settings
          </p>

          <h1 className="mt-2 text-3xl font-black sm:text-4xl">
            My Profile
            <span className="text-orange-500">.</span>
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            Manage your personal and delivery information.
          </p>

        </div>

        {/* NOTIFICATIONS */}
        {message && (
          <div className="mb-6 flex items-center gap-3 rounded-xl bg-green-50 p-4 text-sm font-medium text-green-700">
            <CheckCircle size={20} />
            {message}
          </div>
        )}

        {error && (
          <div className="mb-6 rounded-xl bg-red-50 p-4 text-sm text-red-600">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>

          {/* PROFILE IMAGE CARD */}
          <section className="rounded-3xl bg-white p-7 shadow-sm sm:p-9">

            <h2 className="text-xl font-black">
              Profile Picture
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              Upload a photo to personalize your account.
            </p>

            <div className="mt-7 flex flex-col items-center gap-6 sm:flex-row">

              <div className="relative">

                <div className="flex h-32 w-32 items-center justify-center overflow-hidden rounded-full border-4 border-orange-100 bg-orange-50">

                  {profileImage ? (
                    <img
                      src={profileImage}
                      alt="Profile"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <UserRound
                      size={55}
                      className="text-orange-400"
                    />
                  )}

                </div>

                <button
                  type="button"
                  onClick={() => fileRef.current?.click()}
                  className="absolute bottom-0 right-0 rounded-full bg-orange-500 p-3 text-white shadow-lg hover:bg-orange-600"
                >
                  <Camera size={19} />
                </button>

              </div>

              <div className="text-center sm:text-left">

                <h3 className="font-bold">
                  Upload profile photo
                </h3>

                <p className="mt-2 text-sm text-gray-400">
                  JPG, PNG or WEBP. Maximum size 5MB.
                </p>

                <button
                  type="button"
                  onClick={() => fileRef.current?.click()}
                  className="mt-4 rounded-full border border-gray-200 px-6 py-3 text-sm font-bold hover:border-orange-500 hover:text-orange-500"
                >
                  Choose Image
                </button>

                <input
                  ref={fileRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={handleImageChange}
                  className="hidden"
                />

                {imageFile && (
                  <p className="mt-2 text-xs text-green-600">
                    New image selected: {imageFile.name}
                  </p>
                )}

              </div>

            </div>

          </section>

          {/* PERSONAL INFORMATION */}
          <section className="mt-7 rounded-3xl bg-white p-7 shadow-sm sm:p-9">

            <div className="mb-7">

              <div className="flex items-center gap-3">
                <div className="rounded-xl bg-orange-50 p-3 text-orange-500">
                  <UserRound size={22} />
                </div>

                <div>
                  <h2 className="text-xl font-black">
                    Personal Information
                  </h2>

                  <p className="text-xs text-gray-400">
                    Your basic account details.
                  </p>
                </div>
              </div>

            </div>

            <div className="grid gap-6 sm:grid-cols-2">

              <div>
                <label className="text-sm font-bold">
                  Full Name *
                </label>

                <input
                  required
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="Enter your full name"
                  className={inputClass}
                />
              </div>

              <div>
                <label className="flex items-center gap-2 text-sm font-bold">
                  <Mail size={15} />
                  Email Address *
                </label>

                <input
                  required
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="example@gmail.com"
                  className={inputClass}
                />
              </div>

              <div>
                <label className="flex items-center gap-2 text-sm font-bold">
                  <Phone size={15} />
                  Phone Number *
                </label>

                <input
                  required
                  type="tel"
                  name="phone"
                  value={form.phone}
                  onChange={handleChange}
                  placeholder="Enter phone number"
                  className={inputClass}
                />
              </div>

            </div>

          </section>

          {/* DELIVERY INFORMATION */}
          <section className="mt-7 rounded-3xl bg-white p-7 shadow-sm sm:p-9">

            <div className="mb-7 flex items-center gap-3">

              <div className="rounded-xl bg-orange-50 p-3 text-orange-500">
                <MapPin size={22} />
              </div>

              <div>
                <h2 className="text-xl font-black">
                  Delivery Information
                </h2>

                <p className="text-xs text-gray-400">
                  Your default shipping address.
                </p>
              </div>

            </div>

            <div className="grid gap-6 sm:grid-cols-2">

              <div className="sm:col-span-2">
                <label className="text-sm font-bold">
                  Complete Address *
                </label>

                <textarea
                  required
                  name="address"
                  value={form.address}
                  onChange={handleChange}
                  rows={3}
                  placeholder="House number, street, apartment, landmark..."
                  className={inputClass}
                />
              </div>

              <div>
                <label className="text-sm font-bold">
                  City *
                </label>

                <input
                  required
                  name="city"
                  value={form.city}
                  onChange={handleChange}
                  placeholder="Enter city"
                  className={inputClass}
                />
              </div>

              <div>
                <label className="text-sm font-bold">
                  State *
                </label>

                <input
                  required
                  name="state"
                  value={form.state}
                  onChange={handleChange}
                  placeholder="Enter state"
                  className={inputClass}
                />
              </div>

              <div>
                <label className="text-sm font-bold">
                  Postal Code *
                </label>

                <input
                  required
                  name="postalCode"
                  value={form.postalCode}
                  onChange={handleChange}
                  placeholder="Enter postal code"
                  className={inputClass}
                />
              </div>

              <div>
                <label className="text-sm font-bold">
                  Country *
                </label>

                <input
                  required
                  name="country"
                  value={form.country}
                  onChange={handleChange}
                  placeholder="Enter country"
                  className={inputClass}
                />
              </div>

            </div>

          </section>

          {/* SAVE BUTTON */}
          <div className="mt-7 flex flex-col gap-4 sm:flex-row sm:justify-end">

            <button
              type="button"
              onClick={() => navigate("/")}
              className="rounded-full border border-gray-200 px-8 py-4 font-bold hover:bg-white"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={saving}
              className="flex items-center justify-center gap-2 rounded-full bg-orange-500 px-9 py-4 font-bold text-white shadow-lg shadow-orange-100 hover:bg-orange-600 disabled:opacity-60"
            >

              {saving ? (
                <>
                  <LoaderCircle
                    size={20}
                    className="animate-spin"
                  />
                  Saving Changes...
                </>
              ) : (
                <>
                  <Save size={20} />
                  Save Profile
                </>
              )}

            </button>

          </div>

        </form>

        {/* DANGER ZONE */}
        {/* <section className="mt-12 rounded-3xl border border-red-100 bg-white p-7">

          <h2 className="font-black text-red-500">
            Danger Zone
          </h2>

          <p className="mt-2 text-sm text-gray-500">
            Permanently delete your account and associated data.
          </p> */}

          {/* <button
            disabled={deleting}
            onClick={handleDelete}
            className="mt-5 flex items-center gap-2 rounded-full bg-red-50 px-6 py-3 text-sm font-bold text-red-500 hover:bg-red-100 disabled:opacity-50"
          >

            {deleting ? (
              <LoaderCircle
                size={18}
                className="animate-spin"
              />
            ) : (
              <Trash2 size={18} />
            )}

            Delete My Account

          </button> */}

        {/* </section> */}

      </div>

    </main>
  );
}