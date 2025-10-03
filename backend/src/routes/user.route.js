import express from "express";
import { protectRoute } from "../middleware/auth.middleware.js";
import {
  acceptFriendReq,
  getFriendRequests,
  getMyFriends,
  getOutgoingFriendReqs,
  getRecommendedUsers,
  sendFriendReq,
} from "../controllers/user.controller.js";
const router = express.Router();

router.use(protectRoute);

router.get("/", getRecommendedUsers);

router.get("/friends", getMyFriends);

router.post("/friend-request/:id", sendFriendReq);

router.put("/friend-request/:id/accept", acceptFriendReq);

router.get("/friend-requests", getFriendRequests);

router.get("/outgoing-friend-requests", getOutgoingFriendReqs);

export default router;
