import express from "express";
import cors from "cors";
import dotenv from "dotenv";


dotenv.config();
console.log("Loaded GROQ KEY:", process.env.GROQ_API_KEY?.slice(0,5) + "...");

import { generateStudyPlan } from "./agent/plannerAgent.js";
import { storeTasks } from "./agent/tools.js";


const app = express();

// middlewares
app.use(cors());
app.use(express.json());

// temporary test route
app.get("/", (req, res) => {
  res.send("Fluxo backend is running!");
});

app.get("/test-plan", async (req, res) => {
  const plan = await generateStudyPlan("I want to study Binary Trees in 5 days with 2 hours per day");
  res.json(plan);
});

app.get("/test-save", async (req, res) => {
  const dummyPlan = {
    topic: "Binary Trees",
    totalDays: 2,
    days: [
      { day: 1, task: "Basics", duration: "2 hours" },
      { day: 2, task: "Solve problems", duration: "2 hours" }
    ]
  };

  const result = await storeTasks(dummyPlan);
  res.json(result);
});

app.post("/chat", async (req, res) => {
  try {
    const { message } = req.body;

    if (!message) {
      return res.status(400).json({ error: "message is required" });
    }

    // Generate plan from planner agent
    const plan = await generateStudyPlan(message);

    return res.json({
      success: true,
      plan,
    });

  } catch (err) {
    console.error("Chat error:", err);
    return res.status(500).json({
      error: "Failed to generate study plan",
      details: String(err),
    });
  }
});


app.post("/confirm", async (req, res) => {
  try {
    const { plan } = req.body;

    if (!plan) {
      return res.status(400).json({ error: "plan is required" });
    }

    // Save tasks to local DB
    const result = await storeTasks(plan);

    return res.json({
      success: true,
      message: "Tasks stored successfully",
      result,
    });

  } catch (err) {
    console.error("Confirm error:", err);
    return res.status(500).json({
      error: "Failed to save tasks",
      details: String(err),
    });
  }
});




// listening
const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`Fluxo server running on http://localhost:${PORT}`);
});
