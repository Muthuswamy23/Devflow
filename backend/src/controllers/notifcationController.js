const Notification = require("../models/Notification");

const getNotifications = async (req, res, next) => {
  try {
    const notifications = await Notification.find({ user: req.user.userId }).sort({ createdAt: -1 });
    return res.status(200).json({ success: true, count: notifications.length, data: notifications });
  } catch (error) {
    return next(error);
  }
};

const markRead = async (req, res, next) => {
  try {
    const notification = await Notification.findOne({ _id: req.params.id, user: req.user.userId });
    if (!notification) return res.status(404).json({ success: false, message: "Notification not found" });
    notification.isRead = true;
    await notification.save();
    return res.status(200).json({ success: true, data: notification });
  } catch (error) {
    return next(error);
  }
};

const unreadCount = async (req, res, next) => {
  try {
    const count = await Notification.countDocuments({ user: req.user.userId, isRead: false });
    return res.status(200).json({ success: true, count });
  } catch (error) {
    return next(error);
  }
};

module.exports = { getNotifications, markRead, unreadCount };
