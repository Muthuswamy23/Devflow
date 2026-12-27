const express = require("express")
const router = express.Router()
const {
    getNotifications,
    markRead,
    unreadCount
} = require("../controllers/notifcationController")
const authMiddleware = require("../middleware/authmiddleware")
const validateObjectId = require("../middleware/validateObjectId");

router.get("/",authMiddleware,getNotifications)
router.patch("/:id/read",authMiddleware, validateObjectId("id"),markRead)
router.get("/unread-count",authMiddleware,unreadCount)

module.exports = router
