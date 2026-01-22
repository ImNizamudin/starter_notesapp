import { useEffect } from "react";
import type { JSX } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import Login from "./pages/Login";
import Register from "./pages/Register";
import MainLayout from "./layouts/MainLayout";
import EmailVerified from "./pages/EmailVerified";
import VerifyEmailNotification from "./pages/VerifyEmailNotification";
import VerifyEmail from "./pages/VerifyEmail";
import ResetPassword from "./pages/ResetPassword";
import NoteList from "./pages/NoteList";
// import NoteList from "./pages/workspace/ListWorkspace";
// import CreateWorkspace from "./pages/workspace/CreateWorkspace";
// import EditWorkspace from "./pages/workspace/EditWorkspace";
// import NoteDetail from "./pages/workspace/DetailWorkspace";
import StudyTrackers from "./pages/StudyTracker";
import Profile from "./pages/Profile";
import Media from "./pages/Media";
import CBT from "./pages/CBT";
import Shop from "./pages/Shop";
import Inventory from "./pages/Inventory";
// import ShopDetail from "./pages/ShopDetail";
// import KanbanPage from "./pages/KanbanPage";
import { useAuthStore } from "./store/auth";

function setupGlobalErrorHandling() {
  const originalErrorHandler = window.onerror;
  const originalPromiseHandler = window.onunhandledrejection;

  window.onerror = function (message, source, lineno, colno, error) {
    if (
      message.toString().includes("Token expired") ||
      message.toString().includes("Unauthorized")
    ) {
      useAuthStore.getState().logout();
    }

    if (originalErrorHandler) {
      return originalErrorHandler.call(
        this,
        message,
        source,
        lineno,
        colno,
        error,
      );
    }

    return false;
  };

  window.onunhandledrejection = function (event) {
    if (
      event.reason?.message?.includes("Token expired") ||
      event.reason?.message?.includes("Unauthorized") ||
      event.reason?.response?.status === 401
    ) {
      useAuthStore.getState().logout();
    }

    if (originalPromiseHandler) {
      return originalPromiseHandler?.call(this as Window, event);
    }

    return false;
  };
}

function PrivateRoute({
  children,
  activeMenu,
}: {
  children: JSX.Element;
  activeMenu?: string;
}) {
  const token = useAuthStore((s) => s.accessToken);
  return token ? (
    <MainLayout activeMenu={activeMenu}>{children}</MainLayout>
  ) : (
    <Navigate to="/login" />
  );
}

function PublicRoute({ children }: { children: JSX.Element }) {
  const token = useAuthStore((s) => s.accessToken);
  return token ? <Navigate to="/" /> : children;
}

export default function App() {
  useEffect(() => {
    setupGlobalErrorHandling();
  }, []);

  return (
    <>
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 4000,
          style: {
            background: "#1f2937",
            color: "#fff",
            border: "1px solid #374151",
          },
          success: {
            style: {
              background: "#065f46",
              border: "1px solid #059669",
            },
          },
          error: {
            style: {
              background: "#7f1d1d",
              border: "1px solid #dc2626",
            },
          },
        }}
      />

      <BrowserRouter>
        <Routes>
          <Route
            path="/login"
            element={
              <PublicRoute>
                <Login />
              </PublicRoute>
            }
          />

          <Route
            path="/register"
            element={
              <PublicRoute>
                <Register />
              </PublicRoute>
            }
          />

          <Route path="/verify-email" element={<VerifyEmail />} />
          <Route path="/email-verified" element={<EmailVerified />} />
          <Route
            path="/verify-email/notification"
            element={<VerifyEmailNotification />}
          />

          <Route path="reset-password" element={<ResetPassword />} />

          <Route
            path="/"
            element={
              <PrivateRoute activeMenu="notes">
                <NoteList />
              </PrivateRoute>
            }
          />
          {/* <Route
            path="/notes/new"
            element={
              <PrivateRoute activeMenu="notes">
                <CreateWorkspace />
              </PrivateRoute>
            }
          /> */}
          {/* <Route
            path="/notes/:id"
            element={
              <PrivateRoute activeMenu="notes">
                <NoteDetail />
              </PrivateRoute>
            }
          /> */}
          {/* <Route
            path="/notes/:id/edit"
            element={
              <PrivateRoute activeMenu="notes">
                <EditWorkspace />
              </PrivateRoute>
            }
          /> */}

          <Route
            path="/cbt"
            element={
              <PrivateRoute activeMenu="cbt">
                <CBT />
              </PrivateRoute>
            }
          />

          <Route
            path="/shop"
            element={
              <PrivateRoute activeMenu="shop">
                <Shop />
              </PrivateRoute>
            }
          />

          {/* <Route
            path="/shop/:shopId"
            element={
              <PrivateRoute activeMenu="shop">
                <ShopDetail />
              </PrivateRoute>
            }
          /> */}

          <Route
            path="/inventory"
            element={
              <PrivateRoute activeMenu="inventory">
                <Inventory />
              </PrivateRoute>
            }
          />

          {/* <Route
            path="/kanban/:noteId"
            element={
              <PrivateRoute activeMenu="kanban">
                <KanbanPage />
              </PrivateRoute>
            }
          /> */}

          <Route
            path="/media"
            element={
              <PrivateRoute activeMenu="media">
                <Media />
              </PrivateRoute>
            }
          />
          <Route
            path="/profile"
            element={
              <PrivateRoute activeMenu="profile">
                <Profile />
              </PrivateRoute>
            }
          />
          <Route
            path="/study_tracker"
            element={
              <PrivateRoute activeMenu="notes">
                <StudyTrackers />
              </PrivateRoute>
            }
          />
        </Routes>
      </BrowserRouter>
    </>
  );
}
