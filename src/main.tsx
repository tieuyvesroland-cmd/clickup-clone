import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import { ErrorBoundary } from "./components/ErrorBoundary.tsx";
import { setupDevErrorHandling, setupPerformanceMonitoring, setupHotReloadHelper, setupServerHealthCheck, setupErrorRecoveryAssistant } from "./utils/devErrorHandler";
import "./index.css";
import "./utils/devReset.ts";

// Initialize development error handling
setupDevErrorHandling();
setupPerformanceMonitoring();
setupHotReloadHelper();
setupServerHealthCheck();
setupErrorRecoveryAssistant();

createRoot(document.getElementById("root")!).render(
  <ErrorBoundary>
    <App />
  </ErrorBoundary>
);
