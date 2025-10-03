import mongoose from "mongoose";
import bycrypt from "bcryptjs";

const userSchema = new mongoose.Schema(
  {
    fullName: {
      type: String,
      required: ["true", "missing username, please provide username"],
    },
    email: {
      type: String,
      unique: true,
      trim: true,
      required: ["true", "missing email, please provide email"],
    },
    password: {
      type: String,
      minlength: 5,
      required: ["true", "password is required, min 5 characters"],
    },
    bio: {
      type: String,
      default: "",
    },
    profilePic: {
      type: String,
      default: "",
    },
    nativeLanguage: {
      type: String,
      default: "",
    },
    learningLanguage: {
      type: String,
      default: "",
    },
    location: {
      type: String,
      default: "",
    },
    isOnboarded: {
      // if this is false ,they cant access /chat route and others
      type: Boolean,
      default: false,
    },
    friends: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },
    ],
  },
  { timestamps: true }
);

userSchema.pre("save", async function (next) {
  try {
    if (!this.isModified("password")) return next();

    const salt = await bycrypt.genSalt(10);
    this.password = await bycrypt.hash(this.password, salt);
    next();
  } catch (error) {
    console.log("error hashing user password ", error.message);
    next(error);
  }
});

userSchema.methods.checkPassword = function (password) {
  return bycrypt.compare(password, this.password);
};

const User = mongoose.model("User", userSchema);
export default User;
