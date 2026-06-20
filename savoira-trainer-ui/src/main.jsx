import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";

import App from "./App";
import "./styles/tokens.css";
import "./styles/global.css";
import "./styles/home.css";
import "./styles/portal-layout.css";
import "./styles/sidebar.css";
import "./styles/dashboard.css";
import "./styles/profile.css";
import "./styles/calendar.css";

ReactDOM.createRoot(document.getElementById("root")).render(
  <BrowserRouter>
    <App />
  </BrowserRouter>
);