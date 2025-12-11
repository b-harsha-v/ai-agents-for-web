import { ChatGroq } from "@langchain/groq";
import { z } from "zod";
import dotenv from "dotenv";

dotenv.config();

// Define the structure of the study plan using Zod
const PlanSchema = z.object({
  topic: z.string(),
  totalDays: z.number(),
  days: z.array(
    z.object({
      day: z.number(),
      task: z.string(),
      duration: z.string().optional()
    })
  ),
  needsConfirmation: z.boolean().optional()
});

// Initialize the Groq model using LangChain wrapper
const model = new ChatGroq({
  apiKey: process.env.GROQ_API_KEY,
  model: "llama-3.3-70b-versatile",  // Great for structured output
});

/**
 * Generate a structured study plan from user message
 */
export async function generateStudyPlan(userMessage) {
  if (!process.env.GROQ_API_KEY) {
    throw new Error("GROQ_API_KEY is missing in .env");
  }

  const prompt = `
You are Fluxo — an AI study planner.

User input:
"${userMessage}"

Your job:
1. Understand what topic the user wants to study.
2. Generate a structured study plan.
3. Split the plan by days.
4. Estimate total days intelligently.
5. Fit tasks into daily time if user mentions available hours.
6. ALWAYS return ONLY valid JSON.

Return JSON in this exact structure:

{
  "topic": "string",
  "totalDays": number,
  "days": [
    { "day": 1, "task": "string", "duration": "string" }
  ],
  "needsConfirmation": true
}

Return ONLY the JSON object. No explanations.
`;

  const response = await model.invoke(prompt);
  const text = response.content;

  // Extract JSON from the response
  const jsonMatch = text.match(/\{[\s\S]*\}/);

  if (!jsonMatch) {
    throw new Error("LLM did not return JSON. Response was: " + text);
  }

  let json;
  try {
    json = JSON.parse(jsonMatch[0]);
  } catch (err) {
    throw new Error("Invalid JSON from LLM: " + jsonMatch[0]);
  }

  // Validate shape using Zod
  const validated = PlanSchema.parse(json);

  // Ensure this field always exists
  validated.needsConfirmation = true;

  return validated;
}
