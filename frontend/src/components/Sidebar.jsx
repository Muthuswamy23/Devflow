
import {
  LayoutDashboard,
  FolderKanban,
  CheckSquare,
  FileText,
  Bell,
  Settings,
  LogOut
} from "lucide-react";

import { NavLink } from "react-router-dom";
import { useAuth } from "../context/useAuth";
import "../styles/sidebar.css";

export default function Sidebar({ isOpen, onClose }) {
  const { logout } = useAuth();

  const navigation = [
    { name: "Dashboard", path: "/dashboard", icon: LayoutDashboard },
    { name: "Projects", path: "/projects", icon: FolderKanban },
    { name: "My Tasks", path: "/tasks", icon: CheckSquare },
    { name: "Notes", path: "/notes", icon: FileText },
    { name: "Notifications", path: "/notifications", icon: Bell },
    { name: "Settings", path: "/settings", icon: Settings },
  ];

  return (
    <aside className={`sidebar ${isOpen ? "sidebar-open" : ""}`}>
      <div className="side-logo">
          <span className="logo"><svg  xmlns="http://www.w3.org/2000/svg"  width="200"  height="50"  viewBox="0 0 500 160"  fill="none">    <g    stroke="#00BFAE"    	strokeWidth="18"    strokeLinecap="round"    strokeLinejoin="round"  >    <path d="M20 55 H65" />    <path d="M8 80 H90" />    <path d="M22 105 H65" />    <path d="M105 35 L150 80 L105 125" />  </g>  <text    x="185"    y="108"    fill="#333333"    fontFamily="Inter, Arial, Helvetica, sans-serif"    fontSize="88"    fontWeight="700"    letterSpacing="-3"  >Devflow</text></svg></span>
      </div>  
      <div className="workspace"><span>My Workspace</span></div>
      <nav className="sidebar-navigation">
        <p className="sidebar-heading">Menu</p>
        {navigation.map((item) => {
          const Icon = item.icon;

          return (
            <NavLink
              key={item.name}
              onClick={onClose}
              to={item.path}
              className={({ isActive }) =>
                isActive ? "nav-item active" : "nav-item"
              }
            >
              <Icon size={19} />
              <span>{item.name}</span>
            </NavLink>
          );
        })}
      </nav>
      <div className="sidebar-bottom">
        <button className="logout-button" onClick={logout}>
          <LogOut size={19} />
          <span>Logout</span>
        </button>
      </div>
    </aside>
  );
}
