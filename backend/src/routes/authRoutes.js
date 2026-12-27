
const express = require("express");
const router = express.Router();

const {
    registerUser,
    loginUser,
    getProfile,
    logoutUser
} = require("../controllers/authController");

const authMiddleware = require("../middleware/authmiddleware");

router.post("/auth/register", registerUser);
router.post("/auth/login", loginUser);
router.get("/users/me", authMiddleware, getProfile);
router.post("/auth/logout", authMiddleware, logoutUser);

module.exports = router;
