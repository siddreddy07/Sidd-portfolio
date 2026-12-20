import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router";
import App from "./App.tsx";
import { ThemeProvider } from "./lib/theme";
import "./index.css";
import { startAnimatedFavicon } from "./lib/favicon";
import { XMAS } from "./lib/season";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <ThemeProvider>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </ThemeProvider>
  </StrictMode>,
);

startAnimatedFavicon();
document.documentElement.toggleAttribute("data-xmas", XMAS);
