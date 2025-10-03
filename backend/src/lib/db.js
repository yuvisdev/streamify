import "dotenv/config";
import moogose from "mongoose";

export const connectDB = async () => {
  try {
    await moogose.connect(process.env.MONGO_URI);
    console.log("db connected successfully!!");
  } catch (error) {
    console.log("error: db cant connect", error.message);
    process.exit(1);
  }
};
