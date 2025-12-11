import fs from "fs/promises";
import path from "path";

const DB_FILE = path.resolve("./db/tasks.json");

/**
 * Stores study plan tasks in tasks.json
 * Each "day" becomes one stored task.
 */
export async function storeTasks(plan) {
  let existing = [];

  try {
    const raw = await fs.readFile(DB_FILE, "utf-8");
    existing = JSON.parse(raw || "[]");
  } catch (err) {
    existing = [];
  }

  const newTasks = plan.days.map((d) => ({
    id: `${plan.topic.replace(/\s+/g, "_")}_day${d.day}_${Date.now()}`,
    topic: plan.topic,
    day: d.day,
    task: d.task,
    duration: d.duration || null,
    createdAt: new Date().toISOString(),
  }));

  const updated = [...existing, ...newTasks];

  await fs.writeFile(DB_FILE, JSON.stringify(updated, null, 2), "utf-8");

  return {
    success: true,
    storedCount: newTasks.length,
    tasks: newTasks,
  };
}
