
const express = require("express");
const router = express.Router();

const {
    registerUser,
    loginUser,
    getProfile,
    logoutUser
} = require("../controllers/authController");

const authMiddleware = require("../middleware/authmiddleware");
const authRateLimiter = require("../middleware/authRateLimiter");


router.post("/auth/login", authRateLimiter, loginUser);
router.post("/auth/register", authRateLimiter, registerUser);
router.get("/users/me", authMiddleware, getProfile);
router.post("/auth/logout", authMiddleware, logoutUser);

module.exports = router;
