import User from "../model/user.model.js";

import jwt from "jsonwebtoken";

export const protectRoute = async (req, res, next) => {
  try {
    console.log("protectRoute hit. Cookies:", req.cookies);

    const cookieToken = req.cookies?.accessToken || null;
    const authHeader = req.headers.authorization;
    let token = cookieToken;

    // dev fallback: accept Bearer token as well
    if (!token && authHeader?.startsWith("Bearer ")) {
      token = authHeader.split(" ")[1];
      console.log("Using Authorization header token");
    }

    if (!token) {
      return res
        .status(401)
        .json({ message: "Unauthorized - No token provided" });
    }

    let decoded;
    try {
      decoded = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET);
    } catch (err) {
      console.error("JWT verify failed:", err.message);
      return res.status(401).json({ message: "Unauthorized - Invalid Token!" });
    }

    const userId = decoded.userId || decoded.id || decoded._id;
    if (!userId) {
      return res
        .status(401)
        .json({ message: "Unauthorized - Invalid Token Payload" });
    }

    const user = await User.findById(userId).select("-password");
    if (!user) {
      return res
        .status(401)
        .json({ message: "Unauthorized - user not found!" });
    }

    req.user = user;
    next();
  } catch (error) {
    console.error("something went wrong in protect route", error);
    res.status(401).json({ message: "Invalid or expired token" });
  }
};
