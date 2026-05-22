import { OpenAI } from "openai";
import { generateMockPlan } from "./mockData.js";
import dotenv from "dotenv";

dotenv.config();

let openai = null;
if (process.env.OPENAI_API_KEY) {
  openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
  });
}

export async function generateTravelPlan(destination, days, budget, interests, travelType) {
  if (!openai) {
    console.log("No OpenAI API key found, generating high-fidelity mock itinerary.");
    return generateMockPlan(destination, days, budget, interests, travelType);
  }

  try {
    const prompt = `You are a world-class travel planner. Create a premium, highly detailed ${days}-day itinerary for a ${travelType} trip to "${destination}" with an overall budget of $${budget} and interests: "${interests}".
    
    You MUST respond with a valid JSON object matching this exact JSON schema:
    {
      "destination": "Name of the destination",
      "totalBudget": ${budget},
      "daysCount": ${days},
      "travelType": "${travelType}",
      "budgetCategory": "budget | moderate | luxury",
      "summary": "A detailed, premium summary of the overall trip theme, vibe, and expectation.",
      "itinerary": [
        {
          "day": 1,
          "title": "Short title of the day's main focus",
          "items": [
            {
              "id": "unique-id-string (e.g. day1-1)",
              "title": "Name of the hotel, activity, or restaurant",
              "type": "hotel | activity | food",
              "description": "Engaging 1-2 sentence description of the place and experience.",
              "cost": 50,
              "time": "Time range, e.g. 09:00 AM - 12:00 PM",
              "location": {
                "lat": 48.8566,
                "lng": 2.3522,
                "name": "Location Name"
              },
              "tags": ["Tag1", "Tag2"],
              "image": "https://images.unsplash.com/photo-... URL or blank string"
            }
          ]
        }
      ],
      "stats": {
        "estimatedTotal": 500,
        "hotelCost": 200,
        "activityCost": 150,
        "foodCost": 100,
        "transportCost": 50
      }
    }

    Ensure:
    1. Geographic Coordinates: Every item's location (lat, lng) MUST be highly accurate and placed correctly in the real-world boundaries of "${destination}".
    2. Items per day: Provide 3 to 5 items per day, starting with a hotel (for lodging/day base), followed by activities and food spots.
    3. Cost distribution: Distribute costs realistically according to the total budget ($${budget}) and tier.
    4. Image URLs: Provide high-quality Unsplash image URLs from categories like travel, hotel, restaurant, or nature if possible.
    `;

    const response = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "system",
          content: "You are a travel assistant that strictly outputs raw JSON in the requested format. Do not write markdown blocks or any conversational prose outside the JSON.",
        },
        {
          role: "user",
          content: prompt,
        },
      ],
      response_format: { type: "json_object" },
      temperature: 0.7,
    });

    const content = response.choices[0].message.content;
    const plan = JSON.parse(content);
    return plan;
  } catch (error) {
    console.error("OpenAI API invocation failed. Falling back to Mock service:", error.message);
    return generateMockPlan(destination, days, budget, interests, travelType);
  }
}
