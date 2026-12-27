import { useCallback, useEffect, useMemo, useState } from "react";
import { Bell, Check, CheckCheck, RefreshCw } from "lucide-react";
import api from "../services/api";
import { MessageBanner, MetricCard, PageHeader, StatePanel } from "../components/PagePrimitives";
import { formatDate, getErrorMessage } from "../utils/pageUtils";
import "../styles/page-shared.css";
import "../styles/notifications.css";

const filters = [
  { value: "all", label: "All" },
  { value: "unread", label: "Unread" },
  { value: "read", label: "Read" },
];

async function fetchNotificationData() {
  const [listResult, countResult] = await Promise.allSettled([
    api.get("/"),
    api.get("/unread-count"),
  ]);
  if (listResult.status === "rejected") throw listResult.reason;
  const list = listResult.value.data.data || [];
  const count = countResult.status === "fulfilled"
    ? countResult.value.data.count || 0
    : list.filter((notification) => !notification.isRead).length;
  return { list, count, countUnavailable: countResult.status === "rejected" };
}

export default function Notifications() {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState(null);

  const loadNotifications = useCallback(async () => {
    setRefreshing(true);
    try {
      const { list, count, countUnavailable } = await fetchNotificationData();
      setNotifications(list);
      setUnreadCount(count);
      if (countUnavailable) {
        setError("The unread total could not be refreshed. The list is available.");
      } else {
        setError("");
      }
    } catch (requestError) {
      setError(getErrorMessage(requestError, "Could not load notifications."));
    } finally {
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetchNotificationData()
      .then(({ list, count, countUnavailable }) => {
        if (!active) return;
        setNotifications(list);
        setUnreadCount(count);
        if (countUnavailable) setError("The unread total could not be refreshed. The list is available.");
      })
      .catch((requestError) => {
        if (active) setError(getErrorMessage(requestError, "Could not load notifications."));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, []);

  const visibleNotifications = useMemo(() => notifications.filter((notification) => {
    if (filter === "unread") return !notification.isRead;
    if (filter === "read") return notification.isRead;
    return true;
  }), [filter, notifications]);

  async function handleMarkRead(notification) {
    if (notification.isRead) return;
    try {
      setError("");
      setBusyId(notification._id);
      const response = await api.patch(`/${notification._id}/read`);
      const updated = response.data.data || { ...notification, isRead: true };
      setNotifications((previous) => previous.map((item) => item._id === notification._id ? updated : item));
      setUnreadCount((previous) => Math.max(0, previous - 1));
    } catch (requestError) {
      setError(getErrorMessage(requestError, "Could not mark this notification as read."));
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="df-page notifications-page">
      <PageHeader
        eyebrow="UPDATES"
        title="Notifications"
        description="Recent activity from your workspaces and projects."
        action={<button className="df-secondary-button" type="button" disabled={refreshing || loading} onClick={loadNotifications}><RefreshCw size={15} className={refreshing ? "df-spin" : ""} /> Refresh</button>}
      />

      <div className="df-metrics-grid notifications-metric-grid">
        <MetricCard icon={Bell} label="Total updates" value={notifications.length} detail="Available in your inbox" />
        <MetricCard icon={CheckCheck} label="Unread" value={unreadCount} detail="Waiting for you" />
      </div>

      <section className="df-section-card">
        <div className="notifications-toolbar">
          <div><h2>Inbox</h2><p>Open updates and mark them as read when you’re done.</p></div>
          <div className="notifications-filter" role="tablist" aria-label="Filter notifications">
            {filters.map((item) => <button key={item.value} type="button" role="tab" aria-selected={filter === item.value} className={filter === item.value ? "active" : ""} onClick={() => setFilter(item.value)}>{item.label}{item.value === "unread" && <span>{unreadCount}</span>}</button>)}
          </div>
        </div>
        <MessageBanner tone={error.includes("could not be refreshed") ? "info" : "error"}>{error}</MessageBanner>

        {loading ? (
          <StatePanel title="Loading notifications" description="Checking for recent updates…" />
        ) : notifications.length === 0 ? (
          <StatePanel title="You’re all caught up" description="New project and task activity will appear here when it’s available." />
        ) : visibleNotifications.length === 0 ? (
          <StatePanel title={`No ${filter} notifications`} description="Switch the filter to see the rest of your inbox." />
        ) : (
          <div className="notification-page-list">
            {visibleNotifications.map((notification) => (
              <article className={`notification-page-item ${notification.isRead ? "read" : "unread"}`} key={notification._id}>
                <span className="notification-page-icon"><Bell size={17} /></span>
                <div className="notification-page-copy">
                  <div className="notification-page-titleline"><span className="notification-type-chip">{notification.type || "update"}</span>{!notification.isRead && <span className="notification-new-dot" aria-label="Unread" />}</div>
                  <p>{notification.message}</p>
                  <time dateTime={notification.createdAt || undefined}>{formatDate(notification.createdAt, { month: "short", day: "numeric", year: "numeric" })}{notification.createdAt ? ` · ${new Date(notification.createdAt).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}` : ""}</time>
                </div>
                {!notification.isRead ? (
                  <button className="df-secondary-button notification-mark-button" type="button" disabled={busyId === notification._id} onClick={() => handleMarkRead(notification)}><Check size={15} /> Mark read</button>
                ) : <span className="notification-read-label">Read</span>}
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
