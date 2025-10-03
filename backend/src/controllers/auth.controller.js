import { upsertStreamUser } from "../lib/stream.js";
import User from "../model/user.model.js";
import jwt from "jsonwebtoken";

function generateToken(userId) {
  if (!process.env.ACCESS_TOKEN_SECRET) {
    // helpful error early in dev — remove in production if you prefer
    throw new Error("JWT_SECRET is not set in environment variables");
  }

  const accessToken = jwt.sign({ userId }, process.env.ACCESS_TOKEN_SECRET, {
    expiresIn: "7d",
  });

  return { accessToken };
}

function setCookies(res, at) {
  const isProd = process.env.NODE_ENV === "production";

  res.cookie("accessToken", at, {
    httpOnly: true,
    secure: isProd, // require HTTPS in prod
    sameSite: isProd ? "none" : "lax", // none+secure for prod cross-site; lax for dev
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: "/",
  });
}

export const signup = async (req, res) => {
  try {
    const { fullName, email, password } = req.body;

    if (!fullName || !email || !password) {
      return res.status(400).json({ message: "all feilds are required" });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ message: "Invalid email format" });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res
        .status(400)
        .json({ message: "Email already exists, please use different one." });
    }

    const randomIdx = Math.round(Math.random() * 100) + 1;
    const randomAvatar = `https://avatar.iran.liara.run/public/${randomIdx}.png`;

    const user = await User.create({
      fullName: fullName,
      email: email,
      password: password,
      profilePic: randomAvatar,
    });

    try {
      await upsertStreamUser({
        id: user._id.toString(),
        name: user.fullName,
        image: user.profilePic || "",
      });
      console.log("stream user created for " + user.fullName);
    } catch (error) {
      console.error("error is upserting user in stream", error.message);
    }

    const { accessToken } = generateToken(user._id);
    setCookies(res, accessToken);

    res.status(201).json({
      message: "user created successfully",
      user,
    });
  } catch (error) {
    console.error("something went wrong in signup route");
    res.status(500).json({ message: "server error", error: error.message });
  }
};

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: "both fields are required!" });
    }
    const user = await User.findOne({ email });

    if (user && (await user.checkPassword(password))) {
      const { accessToken } = generateToken(user._id);
      setCookies(res, accessToken);

      return res.status(200).json({
        message: "login successfull",
        user: {
          id: user._id,
          fullName: user.fullName,
          email: user.email,
        },
      });
    } else {
      return res
        .status(401)
        .json({ message: "Invalid email or password, try again!" });
    }
  } catch (error) {
    console.error("something went wrong in login route");
    res.status(500).json({ message: "server error", error: error.message });
  }
};

export const logout = async (req, res) => {
  try {
    const access_token = req.cookies.accessToken;
    if (!access_token) {
      return res.status(401).json({ message: "No token found" });
    }

    res.clearCookie("accessToken", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
      path: "/",
    });

    return res.status(200).json({ message: "Logged out successfully" });
  } catch (error) {
    console.error("something went wrong in logout route");
    res.status(500).json({ message: "server error", error: error.message });
  }
};

export const onBoard = async (req, res) => {
  try {
    const userId = req.user._id;

    const { fullName, bio, nativeLanguage, learningLanguage, location } =
      req.body;

    // normal missing field check
    if (
      !fullName ||
      !bio ||
      !nativeLanguage ||
      !learningLanguage ||
      !location
    ) {
      return res.status(400).json({
        message: "All fields are required",
        missingFields: [
          !fullName && "fullName",
          !bio && "bio",
          !nativeLanguage && "nativeLanguage",
          !learningLanguage && "learningLanguage",
          !location && "location",
        ].filter(Boolean),
      });
    }

    const updatedUser = await User.findByIdAndUpdate(
      userId,
      {
        ...req.body,
        isOnboarded: true,
      },
      {
        new: true,
      }
    );

    if (!updatedUser)
      return res.status(404).json({ message: "User not found" });

    try {
      await upsertStreamUser({
        id: updatedUser._id.toString(),
        name: updatedUser.fullName,
        image: updatedUser.profilePic || "",
      });
      console.log(
        `Stream user updated after onboarding for ${updatedUser.fullName}`
      );
    } catch (streamError) {
      console.log(
        "Error updating Stream user during onboarding:",
        streamError.message
      );
    }

    res
      .status(200)
      .json({ message: "user updated succesfully", user: updatedUser });
  } catch (error) {
    console.error("Onboarding error:", error);
    res.status(500).json({ message: "Internal Server Error" });
  }
};
