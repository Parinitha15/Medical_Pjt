import { Router } from "express";
import { generateTravelPlan } from "../services/openai.js";

const router = Router();

// Endpoint to generate a travel plan
router.post("/generate", async (req, res) => {
  const { destination, days, budget, interests, travelType } = req.body;

  // Simple validation
  if (!destination) {
    return res.status(400).json({ error: "Destination is required." });
  }

  const numDays = parseInt(days) || 3;
  const numBudget = parseFloat(budget) || 1000;
  const interestStr = interests || "Sightseeing";
  const typeStr = travelType || "solo";

  try {
    console.log(`Generating plan for ${destination} | Days: ${numDays} | Budget: $${numBudget} | Type: ${typeStr}`);
    const plan = await generateTravelPlan(destination, numDays, numBudget, interestStr, typeStr);
    return res.status(200).json(plan);
  } catch (error) {
    console.error("Endpoint generation failed:", error);
    return res.status(500).json({ error: "Failed to generate travel plan." });
  }
});

export default router;
