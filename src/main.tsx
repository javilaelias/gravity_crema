import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { setAnalyticsSink } from "./services/analytics";
import { recordLocalAchievementsEvent } from "./services/localAchievements";
import { recordLocalStatsEvent } from "./services/localStats";
import { configureNativeChrome } from "./services/nativeChrome";
import { registerServiceWorker } from "./services/pwa";
import App from "./ui/App";
import "./style.css";

setAnalyticsSink((event) => {
  recordLocalStatsEvent(event);
  recordLocalAchievementsEvent(event);
});

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

registerServiceWorker();
void configureNativeChrome();
