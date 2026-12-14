import { clerkClient, getAuth } from "@clerk/express";
import User from "../models/User.js";
import { upsertStreamUser } from "../lib/stream.js";

export const protectRoute = [
  async (req, res, next) => {
    try {
      const { userId: clerkId } = getAuth(req);

      if (!clerkId) {
        return res.status(401).json({ message: "Unauthorized - invalid token" });
      }

      let user = await User.findOne({ clerkId });

      // Fallback sync if Clerk webhook via Inngest has not created the user yet
      if (!user) {
        try {
          const clerkUser = await clerkClient.users.getUser(clerkId);
          const email =
            clerkUser.emailAddresses?.[0]?.emailAddress || `${clerkId}@users.nexinterview.local`;
          const fullName =
            [clerkUser.firstName, clerkUser.lastName].filter(Boolean).join(" ").trim() ||
            clerkUser.username ||
            "Developer";
          const profileImage = clerkUser.imageUrl || "";

          user = await User.findOneAndUpdate(
            { clerkId },
            {
              $setOnInsert: {
                clerkId,
                email,
                name: fullName,
                profileImage,
              },
            },
            { upsert: true, new: true }
          );

          await upsertStreamUser({
            id: clerkId,
            name: fullName,
            image: profileImage,
          }).catch(() => {});
        } catch (syncError) {
          console.error("Fallback Clerk user sync failed:", syncError.message);
          return res.status(404).json({ message: "User not found" });
        }
      }

      req.user = user;
      next();
    } catch (error) {
      console.error("Error in protectRoute middleware:", error.message);
      res.status(500).json({ message: "Internal Server Error" });
    }
  },
];
