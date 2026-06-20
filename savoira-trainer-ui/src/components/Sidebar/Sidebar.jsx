import PropTypes from "prop-types";
import {
  LayoutDashboard,
  CalendarDays,
  User,
  Receipt,
} from "lucide-react";

import {
  NavLink,
  useNavigate
} from "react-router-dom";

import "./Sidebar.css";

export default function Sidebar({ onLogout }) {
  const navigate = useNavigate();

  async function handleLogout() {
    await onLogout();
    navigate("/");
  }

  return (
    <aside className="sidebar">

      <div className="sidebar-logo">
        Savoira
      </div>

      <nav>

        <NavLink
          to="/portal/dashboard"
          className={({ isActive }) =>
            `sidebar__link ${
              isActive
                ? "sidebar__link--active"
                : ""
            }`
          }
        >
          <LayoutDashboard size={18} />
          <span>Dashboard</span>
        </NavLink>

        <NavLink
          to="/portal/calendar"
          className={({ isActive }) =>
            `sidebar__link ${
              isActive
                ? "sidebar__link--active"
                : ""
            }`
          }
        >
          <CalendarDays size={18} />
          <span>Calendar</span>
        </NavLink>

        <NavLink
          to="/portal/profile"
          className={({ isActive }) =>
            `sidebar__link ${
              isActive
                ? "sidebar__link--active"
                : ""
            }`
          }
        >
          <User size={18} />
          <span>Profile</span>
        </NavLink>

        <NavLink
          to="/portal/invoices"
          className={({ isActive }) =>
            `sidebar__link ${
              isActive
                ? "sidebar__link--active"
                : ""
            }`
          }
        >
          <Receipt size={18} />
          <span>Invoices</span>
        </NavLink>

      </nav>

      <button
        className="sidebar-logout btn btn-ghost"
        onClick={handleLogout}
      >
        Logout
      </button>

    </aside>
  );
}

Sidebar.propTypes = {
  onLogout: PropTypes.func.isRequired,
};