const User = require("../Modules/register");
const Cart = require("../Modules/cart");
const bcrypt = require("bcrypt");
const { setUser, deleteSession } = require("../Services/auth");
const { randomUUID } = require("crypto");

const getCookieOptions = () => {
  const isProd = process.env.NODE_ENV === "production";
  return {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? "none" : "lax",
    maxAge: 7 * 24 * 60 * 60 * 1000,
  };
};

const formatUser = (user) => ({
  _id: user._id,
  name: user.username,
  username: user.username,
  email: user.email,
  phone: user.phone || "",
  profilePicture: user.profilepic || "",
  profilepic: user.profilepic || "",
  address:
    typeof user.address === "string"
      ? user.address
      : user.address?.street || "",
  city: user.address?.city || "",
  state: user.address?.state || user.address?.State || "",
  postalCode: user.address?.postalCode || "",
  country: user.address?.country || "India",
});

// register a new user
const registerUser = async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "All fields are mandatory",
      });
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "User already exists",
      });
    }

    const hashPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
      username: String(name).trim(),
      email: normalizedEmail,
      password: hashPassword,
    });

    const sessionId = randomUUID();
    setUser(sessionId, user);
    res.cookie("sessionID", sessionId, getCookieOptions());

    return res.status(201).json({
      success: true,
      message: "User Registered Successfully",
      user: formatUser(user),
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Internal server error",
      error: error.message,
    });
  }
};

// login an existing user
const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "All fields are mandatory",
      });
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const user = await User.findOne({ email: normalizedEmail });

    if (!user) {
      return res.status(403).json({
        success: false,
        message: "Email doesn't exist",
      });
    }

    const ismatch = await bcrypt.compare(password, user.password);
    if (!ismatch) {
      return res.status(403).json({
        success: false,
        message: "Email or password is wrong",
      });
    }

    const sessionId = randomUUID();
    setUser(sessionId, user);
    res.cookie("sessionID", sessionId, getCookieOptions());

    return res.status(200).json({
      success: true,
      message: "Login Successful",
      name: user.username,
      email: user.email,
      user: formatUser(user),
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
      error: error.message,
    });
  }
};

// logout user
const logout = async (req, res) => {
  const sessionId = req.cookies?.sessionID;
  if (sessionId) {
    deleteSession(sessionId);
  }
  const { maxAge: _maxAge, ...clearOpts } = getCookieOptions();
  res.clearCookie("sessionID", clearOpts);
  return res.status(200).json({
    success: true,
    message: "Logged out successfully",
  });
};

// get active user profile
const getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    return res.status(200).json({
      success: true,
      user: formatUser(user),
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Unable to load profile",
      error: error.message,
    });
  }
};

// delete user
const deleteUser = async (req, res) => {
  try {
    const userId = req.user._id;
    await Cart.deleteOne({ userId });
    await User.deleteOne({ _id: userId });
    if (req.sessionId) {
      deleteSession(req.sessionId);
    }
    const { maxAge: _maxAge, ...clearOpts } = getCookieOptions();
    res.clearCookie("sessionID", clearOpts);

    return res.status(200).json({
      success: true,
      message: "User deleted successfully",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Something went wrong",
      error: error.message,
    });
  }
};

// update user
const updateUser = async (req, res) => {
  try {
    const userId = req.user._id;
    const existing = await User.findById(userId);
    if (!existing) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    const {
      name,
      email,
      phone,
      img,
      profilePicture,
      address,
      city,
      state,
      postalCode,
      country,
    } = req.body;

    const currentAddr =
      existing.address && typeof existing.address === "object"
        ? existing.address
        : {};

    const updates = {
      username: name ? String(name).trim() : existing.username,
      email: email ? String(email).trim().toLowerCase() : existing.email,
      phone: phone !== undefined ? String(phone).trim() : existing.phone,
      profilepic: profilePicture || img || existing.profilepic || "",
      address:
        address && typeof address === "object"
          ? {
              street: address.street ?? currentAddr.street ?? "",
              village_town:
                address.village_town ?? currentAddr.village_town ?? "",
              city: address.city ?? city ?? currentAddr.city ?? "",
              state:
                address.state ??
                address.State ??
                state ??
                currentAddr.state ??
                currentAddr.State ??
                "",
              postalCode:
                address.postalCode ??
                postalCode ??
                currentAddr.postalCode ??
                "",
              country:
                address.country ?? country ?? currentAddr.country ?? "India",
            }
          : {
              street:
                address !== undefined
                  ? String(address).trim()
                  : currentAddr.street || "",
              village_town: currentAddr.village_town || "",
              city:
                city !== undefined
                  ? String(city).trim()
                  : currentAddr.city || "",
              state:
                state !== undefined
                  ? String(state).trim()
                  : currentAddr.state || currentAddr.State || "",
              postalCode:
                postalCode !== undefined
                  ? String(postalCode).trim()
                  : currentAddr.postalCode || "",
              country:
                country !== undefined
                  ? String(country).trim()
                  : currentAddr.country || "India",
            },
    };

    const updated = await User.findByIdAndUpdate(
      userId,
      { $set: updates },
      { new: true }
    );

    return res.status(200).json({
      success: true,
      message: "Data updated successfully",
      user: formatUser(updated),
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Internal server error",
      error: error.message,
    });
  }
};

module.exports = { login, logout, registerUser, getProfile, updateUser, deleteUser };
