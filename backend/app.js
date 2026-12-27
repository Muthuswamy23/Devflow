const express = require("express");
const cors = require("cors");

const authRouter = require("./src/routes/authRoutes");
const workspaceRoutes = require("./src/routes/workspaceRoutes");
const projectRoutes = require("./src/routes/projectRoutes");
const taskRoutes = require("./src/routes/taskRoutes");
const commentRoutes = require("./src/routes/commentRoutes");
const notesRoutes = require("./src/routes/notesRoutes");
const fileRoutes = require("./src/routes/fileRoutes");
const notificationRoutes = require("./src/routes/notificationRoutes");
const errorMiddleware = require("./src/middleware/errorMiddleware");

const app = express();

app.use(
  cors({
    origin: "http://localhost:5173",
  })
);

app.use(express.json());

app.get("/", (req, res) => {
  res.json({
    message: "DevFlow API Running",
  });
});

app.use("/api", authRouter);
app.use("/api", workspaceRoutes);
app.use("/api", projectRoutes);
app.use("/api", taskRoutes);
app.use("/api", commentRoutes);
app.use("/api", notesRoutes);
app.use("/api", fileRoutes);
app.use("/api", notificationRoutes);

app.use((req, res, next) => {
  const error = new Error("API endpoint not found");
  error.statusCode = 404;
  next(error);
});

app.use(errorMiddleware);

module.exports = app;
