
require("dotenv").config();
const mongoose = require("mongoose");

const Workspace = require("./src/models/workspace");
const Project = require("./src/models/Project");
const Task = require("./src/models/Task");
const Comment = require("./src/models/comment");
const Note = require("./src/models/Notes");
const Notification = require("./src/models/Notification");

function getStages(plan, stages = []) {
  if (!plan || typeof plan !== "object") return stages;

  if (plan.stage) stages.push(plan.stage);

  for (const value of Object.values(plan)) {
    if (Array.isArray(value)) {
      value.forEach(item => getStages(item, stages));
    } else if (value && typeof value === "object") {
      getStages(value, stages);
    }
  }

  return stages;
}

async function explainQuery(label, collection, filter, sort = {}) {
  console.log(`\n========== ${label} ==========`);

  const result = await collection
    .find(filter)
    .sort(sort)
    .limit(50)
    .explain("executionStats");

  const stats = result.executionStats;
  const stages = getStages(result.queryPlanner.winningPlan);

  console.log({
    winningPlanStages: [...new Set(stages)],
    nReturned: stats.nReturned,
    totalKeysExamined: stats.totalKeysExamined,
    totalDocsExamined: stats.totalDocsExamined,
    executionTimeMillis: stats.executionTimeMillis,
  });
}

async function runAudit() {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    const workspace = await Workspace.findOne().lean();

    if (!workspace) {
      console.log("No workspace data found. Add sample data before auditing.");
      return;
    }

    const userId = workspace.owner;

    await explainQuery(
      "Workspace membership lookup",
      Workspace.collection,
      {
        $or: [
          { owner: userId },
          { "members.user": userId },
        ],
      }
    );

    await explainQuery(
      "Projects by workspace",
      Project.collection,
      { workspace: workspace._id }
    );

    const project = await Project.findOne({
      workspace: workspace._id,
    }).lean();

    if (!project) {
      console.log("\nNo project found. Skipping task-related queries.");
    } else {
      const task = await Task.findOne({
        project: project._id,
      }).lean();

      await explainQuery(
        "Notes by project",
        Note.collection,
        { project: project._id },
        { createdAt: -1 }
      );

      if (task) {
        await explainQuery(
          "Comments by task",
          Comment.collection,
          { task: task._id },
          { createdAt: 1 }
        );
      } else {
        console.log("\nNo task found. Skipping comment query.");
      }

      await explainQuery(
        "Files by project",
        mongoose.connection.collection("files"),
        { project: project._id },
        { createdAt: -1 }
      );
    }

    await explainQuery(
      "Notifications by user",
      Notification.collection,
      { user: userId },
      { createdAt: -1 }
    );

  } catch (error) {
    console.error("Query plan audit failed:", error);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

runAudit();
