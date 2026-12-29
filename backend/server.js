
require("dotenv").config();

const app = require("./app");
const connectDB = require("./src/config/db");

const PORT = process.env.PORT || 5500;

const validateEnvironment = () => {
  const requiredVariables = ["MONGO_URI", "JWT_SECRET"];

  const missingVariables = requiredVariables.filter(
    (variable) => !process.env[variable]
  );

  if (missingVariables.length > 0) {
    throw new Error(
      `Missing required environment variables: ${missingVariables.join(", ")}`
    );
  }

  if (
    process.env.NODE_ENV === "production" &&
    !process.env.FRONTEND_URL
  ) {
    throw new Error("FRONTEND_URL must be configured in production");
  }

  if (
    process.env.NODE_ENV === "production" &&
    Buffer.byteLength(process.env.JWT_SECRET, "utf8") < 32
  ) {
    throw new Error("JWT_SECRET must be at least 32 bytes in production");
  }
};

const startServer = async () => {
  try {
    validateEnvironment();

    await connectDB();

    app.listen(PORT, () => {
      console.log(`DevFlow API running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  }
};

startServer();
