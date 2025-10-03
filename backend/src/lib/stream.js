import { StreamChat } from "stream-chat";
import "dotenv/config";

const apiKey = process.env.STREAM_API_KEY;
const apiSecret = process.env.STREAM_API_SECRET;

if (!apiKey || !apiSecret) {
  console.error("Stream api key or secret is missing!");
}

//  way to communicate to stream application
const streamClient = StreamChat.getInstance(apiKey, apiSecret);

export const upsertStreamUser = async (userInfo) => {
  try {
    await streamClient.upsertUsers([userInfo]); // if none than create or update the existing one
    return userInfo;
  } catch (error) {
    console.error("error creating user in stream");
  }
};

export const generateStreamToken = (userId) => {
  try {
    // ensure userId is a string
    const userIdStr = userId.toString();
    return streamClient.createToken(userIdStr);
  } catch (error) {
    console.error("Error generating Stream token:", error);
  }
};
