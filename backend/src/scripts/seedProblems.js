import mongoose from "mongoose";
import { ENV } from "../lib/env.js";
import Problem from "../models/Problem.js";
import { ALL_PROBLEMS, CURATED_100_PROBLEMS, DSA_CATEGORIES } from "../data/allProblems.js";

async function seedProblems() {
  if (!ENV.MONGO_URL) {
    console.error("MONGO_DB / MONGO_URL environment variable is not set.");
    process.exit(1);
  }

  await mongoose.connect(ENV.MONGO_URL);
  console.log("Connected to MongoDB for problem seeding.");

  const ops = ALL_PROBLEMS.map((problem) => ({
    updateOne: {
      filter: { id: problem.id },
      update: { $set: problem },
      upsert: true,
    },
  }));

  const result = await Problem.bulkWrite(ops, { ordered: false });

  const totalInDb = await Problem.countDocuments();
  const curatedInDb = await Problem.countDocuments({ source: "curated-100" });
  const legacyInDb = await Problem.countDocuments({ source: "legacy" });

  console.log(
    `Seed completed idempotently -> upserted: ${result.upsertedCount}, modified: ${result.modifiedCount}, matched: ${result.matchedCount}`
  );
  console.log(
    `MongoDB counts -> curated-100: ${curatedInDb}/${CURATED_100_PROBLEMS.length}, legacy preserved: ${legacyInDb}, total: ${totalInDb}`
  );

  for (const cat of DSA_CATEGORIES) {
    const count = await Problem.countDocuments({ category: cat, source: "curated-100" });
    console.log(`  - ${cat}: ${count}`);
  }

  await mongoose.disconnect();
}

seedProblems().catch(async (err) => {
  console.error("Failed to seed problems:", err);
  try {
    await mongoose.disconnect();
  } catch {
    // ignore disconnect error
  }
  process.exit(1);
});
