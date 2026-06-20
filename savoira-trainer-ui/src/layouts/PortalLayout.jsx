import PropTypes from "prop-types";
import Sidebar from "../components/Sidebar/Sidebar";
import { useAuthStore } from "../store/authStore";
import "../styles/portal-layout.css";
export default function PortalLayout({ children }) {
  const logout = useAuthStore((state) => state.logout);

  return (
    <div className="portal-layout">
      <Sidebar onLogout={logout} />
      <main className="portal-content">
        {children}
      </main>
    </div>
  );
}

PortalLayout.propTypes = {
  children: PropTypes.node.isRequired,
};