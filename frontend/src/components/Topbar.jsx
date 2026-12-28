import { useEffect, useRef, useState } from "react";
import { Bell, Check, Search, User,Menu } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import api from "../services/api";
import "../styles/topbar.css";

const pageTitles = {
  "/dashboard": "Dashboard",
  "/projects": "Projects",
  "/tasks": "My Tasks",
  "/notes": "Notes",
  "/notifications": "Notifications",
  "/settings": "Settings",
};

export default function Topbar({ onMenuClick }){
  const location = useLocation();
  const [isOpen, setIsOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loadingNotifications, setLoadingNotifications] = useState(false);
  const [notificationError, setNotificationError] = useState("");
  const panelRef = useRef(null);
  const pageTitle = pageTitles[location.pathname] || "DevFlow";

  async function fetchUnreadCount() {
    try {
      const response = await api.get("/unread-count");
      setUnreadCount(response.data.count || 0);
    } catch (error) {
      console.error("Failed to fetch unread notification count:", error);
    }
  }

  async function fetchNotifications() {
    try {
      setLoadingNotifications(true);
      setNotificationError("");
      // Notifications are mounted at /api, so GET / returns this user's list.
      const response = await api.get("/");
      setNotifications(response.data.data || []);
    } catch (error) {
      console.error("Failed to fetch notifications:", error);
      setNotificationError(
        error.response?.data?.message || "Could not load notifications."
      );
    } finally {
      setLoadingNotifications(false);
    }
  }

  useEffect(() => {
    let active = true;
    api.get("/unread-count")
      .then((response) => {
        if (active) setUnreadCount(response.data.count || 0);
      })
      .catch((error) => {
        console.error("Failed to fetch unread notification count:", error);
      });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    function handleOutsideClick(event) {
      if (panelRef.current && !panelRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    }

    function handleEscape(event) {
      if (event.key === "Escape") setIsOpen(false);
    }

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  async function handleToggleNotifications() {
    const nextOpen = !isOpen;
    setIsOpen(nextOpen);
    if (nextOpen) {
      await Promise.all([fetchNotifications(), fetchUnreadCount()]);
    }
  }

  async function handleMarkAsRead(notificationId) {
    try {
      await api.patch(`/${notificationId}/read`);
      setNotifications((previous) =>
        previous.map((notification) =>
          notification._id === notificationId
            ? { ...notification, isRead: true }
            : notification
        )
      );
      setUnreadCount((previous) => Math.max(0, previous - 1));
    } catch (error) {
      console.error("Failed to mark notification as read:", error);
      setNotificationError(
        error.response?.data?.message || "Could not mark notification as read."
      );
    }
  }

  return (
    <header className="topbar">
      <div className="topbar-left">
        <button
          type="button"
          className="mobile-menu-button"
          onClick={onMenuClick}
          aria-label="Open navigation menu"
          aria-expanded={false}
        >
          <Menu size={23} />
        </button>
        <h1>{pageTitle}</h1>
      </div>

      <div className="topbar-right">
        <div className="topbar-search">
          <Search size={18} />
          <input type="text" placeholder="Search anything" aria-label="Search anything" />
        </div>

        <div className="notification-wrapper" ref={panelRef}>
          <button
            className="notification-button"
            type="button"
            aria-label={`Notifications${unreadCount ? `, ${unreadCount} unread` : ""}`}
            aria-expanded={isOpen}
            onClick={handleToggleNotifications}
          >
            <Bell size={20} />
            {unreadCount > 0 && (
              <span className="notification-count">
                {unreadCount > 99 ? "99+" : unreadCount}
              </span>
            )}
          </button>

          {isOpen && (
            <div className="notification-panel">
              <div className="notification-panel-header">
                <div>
                  <h2>Notifications</h2>
                  <p>{unreadCount} unread</p>
                </div>
                <button
                  type="button"
                  className="notification-refresh"
                  onClick={() => Promise.all([fetchNotifications(), fetchUnreadCount()])}
                >
                  Refresh
                </button>
              </div>

              {loadingNotifications ? (
                <p className="notification-empty">Loading notifications...</p>
              ) : notificationError ? (
                <p className="notification-error">{notificationError}</p>
              ) : notifications.length === 0 ? (
                <p className="notification-empty">You're all caught up.</p>
              ) : (
                <div className="notification-list">
                  {notifications.map((notification) => (
                    <div
                      className={`notification-item ${notification.isRead ? "is-read" : "is-unread"}`}
                      key={notification._id}
                    >
                      <div className="notification-item-content">
                        <p>{notification.message}</p>
                        <small>
                          {notification.createdAt
                            ? new Date(notification.createdAt).toLocaleString()
                            : ""}
                        </small>
                      </div>
                      {!notification.isRead && (
                        <button
                          type="button"
                          className="notification-read-button"
                          aria-label="Mark as read"
                          title="Mark as read"
                          onClick={() => handleMarkAsRead(notification._id)}
                        >
                          <Check size={16} />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        <Link
          className="profile-button"
          to="/settings"
          aria-label="Open settings"
          aria-current={location.pathname === "/settings" ? "page" : undefined}
        >
          <User size={20} />
        </Link>
      </div>
    </header>
  );
}
