const { getUser, deleteSession } = require("../Services/auth");
const User = require("../Modules/register");

async function authMiddleware(req, res, next) {
  try {
    const sessionId = req.cookies?.sessionID;

    if (!sessionId) {
      return res.status(401).json({
        success: false,
        message: "Please login first to continue",
      });
    }

    const sessionUser = getUser(sessionId);

    if (!sessionUser?._id) {
      return res.status(401).json({
        success: false,
        message: "Session expired. Please login again",
      });
    }

    const dbUser = await User.findById(sessionUser._id).select("-password");

    if (!dbUser) {
      deleteSession(sessionId);
      return res.status(401).json({
        success: false,
        message: "Account not found. Please login again",
      });
    }

    req.user = dbUser;
    req.sessionId = sessionId;
    return next();
  } catch (error) {
    console.error("Auth middleware error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to verify session",
    });
  }
}

module.exports = { authMiddleware };
