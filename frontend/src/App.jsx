import { lazy, Suspense } from "react";
import { RedirectToSignIn, useUser } from "@clerk/react";
import { Toaster } from "react-hot-toast";
import { Navigate, Route, Routes } from "react-router";
import HomePage from "./pages/HomePage";
import AuthPage from "./pages/AuthPage";

const Dashboard = lazy(() => import("./pages/Dashboard"));
const DemoPage = lazy(() => import("./pages/Demopage"));
const DocsPage = lazy(() => import("./pages/DocsPage"));
const ProblemIdpage = lazy(() => import("./pages/ProblemIdpage"));
const ProblemPage = lazy(() => import("./pages/ProblemPage"));
const ProgressPage = lazy(() => import("./pages/ProgressPage"));
const SessionPage = lazy(() => import("./pages/SessionPage"));
const SessionsPage = lazy(() => import("./pages/SessionsPage"));
const SettingsPage = lazy(() => import("./pages/SettingsPage"));
const AiInterviewPage = lazy(() => import("./pages/AiInterviewPage"));
const AiInterviewHistoryPage = lazy(() => import("./pages/AiInterviewHistoryPage"));

function PageLoader() {
  return (
    <div className="min-h-screen bg-[#11110F] flex items-center justify-center text-xs text-[#77766F]">
      Loading workspace...
    </div>
  );
}

function Protected({ children }) {
  const { isSignedIn } = useUser();
  return isSignedIn ? children : <RedirectToSignIn />;
}

export default function App() {
  const { isSignedIn, isLoaded } = useUser();

  if (!isLoaded) return <PageLoader />;

  return (
    <>
      <Suspense fallback={<PageLoader />}>
        <Routes>
          <Route
            path="/"
            element={!isSignedIn ? <HomePage /> : <Navigate to="/dashboard" replace />}
          />
          <Route path="/sign-in/*" element={<AuthPage mode="sign-in" />} />
          <Route path="/sign-up/*" element={<AuthPage mode="sign-up" />} />

          <Route
            path="/dashboard"
            element={
              <Protected>
                <Dashboard />
              </Protected>
            }
          />

          <Route path="/problems" element={<ProblemPage />} />
          <Route path="/practice" element={<Navigate to="/problems" replace />} />
          <Route
            path="/problems/:id"
            element={
              <Protected>
                <ProblemIdpage />
              </Protected>
            }
          />

          <Route
            path="/sessions"
            element={
              <Protected>
                <SessionsPage />
              </Protected>
            }
          />
          <Route
            path="/session/:id"
            element={
              <Protected>
                <SessionPage />
              </Protected>
            }
          />

          <Route path="/demo" element={<DemoPage />} />
          <Route path="/docs" element={<DocsPage />} />

          <Route
            path="/settings"
            element={
              <Protected>
                <SettingsPage />
              </Protected>
            }
          />
          <Route
            path="/profile"
            element={
              <Protected>
                <SettingsPage />
              </Protected>
            }
          />
          <Route
            path="/progress"
            element={
              <Protected>
                <ProgressPage />
              </Protected>
            }
          />
          <Route
            path="/ai-interview"
            element={
              <Protected>
                <AiInterviewPage />
              </Protected>
            }
          />
          <Route
            path="/ai-interview/history"
            element={
              <Protected>
                <AiInterviewHistoryPage />
              </Protected>
            }
          />
        </Routes>
      </Suspense>

      <Toaster
        toastOptions={{
          duration: 2500,
          style: {
            background: "#1B1B18",
            color: "#EAE9E3",
            border: "1px solid #302F29",
            fontSize: "13px",
          },
        }}
      />
    </>
  );
}
