import mongoose from "mongoose";

const userTokenWalletSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },
    clerkId: {
      type: String,
      required: true,
      unique: true,
    },
    freeCreditsTotal: {
      type: Number,
      default: 2,
      min: 0,
    },
    freeCreditsUsed: {
      type: Number,
      default: 0,
      min: 0,
    },
    // Reserved slots for in-progress free interviews to prevent concurrent bypass;
    // released without consuming freeCreditsUsed if interview fails or is abandoned.
    freeCreditsReserved: {
      type: Number,
      default: 0,
      min: 0,
    },
    tokenBalance: {
      type: Number,
      default: 0,
      min: 0,
    },
  },
  { timestamps: true }
);

const UserTokenWallet = mongoose.model("UserTokenWallet", userTokenWalletSchema);

export default UserTokenWallet;
