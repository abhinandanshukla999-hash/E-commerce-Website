const { getUser } = require("../Services/auth");
const User = require("../Modules/register");

const DEFAULT_USER_EMAIL = "guest@local.store";

async function getDefaultUser() {
  let user = await User.findOne({ email: DEFAULT_USER_EMAIL });
  if (!user) {
    user = await User.create({
      username: "Customer",
      email: DEFAULT_USER_EMAIL,
      password: "-",
      phone: "",
      address: {
        street: "",
        village_town: "",
        city: "",
        State: "",
      },
    });
  }
  return user;
}

async function authMiddleware(req, res, next) {
  try {
    const sessionId = req.cookies?.sessionID;
    const sessionUser = sessionId ? getUser(sessionId) : null;

    if (sessionUser?._id) {
      const dbUser = await User.findById(sessionUser._id);
      if (dbUser) {
        req.user = dbUser;
        return next();
      }
    }

    req.user = await getDefaultUser();
    return next();
  } catch (error) {
    console.error("Auth middleware error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to load user session",
    });
  }
}

module.exports = { authMiddleware };
