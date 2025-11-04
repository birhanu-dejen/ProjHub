import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import HomePage from "./pages/HomePage";
import SignupPage from "./pages/SignupPage";
import LoginPage from "./pages/LoginPage";
import DashboardPage from "./pages/DashboardPage";
import UnauthorizedPage from "./pages/UnauthorizedPage";
import { AuthProvider } from "./contexts/auth-context";
import { ProtectedRoute } from "./routes/protected-route";
import { useAuthLoad } from "./hooks/useAuthLoad";

function AuthLoader() {
  useAuthLoad(); // fetch current user via cookie
  return null;
}

function App() {
  return (
    <Router>
      <AuthProvider>
        {/* Initialize auth state */}
        <AuthLoader />

        <Routes>
          {/* Public routes */}
          <Route path="/" element={<HomePage />} />
          <Route path="/signup" element={<SignupPage />} />
          <Route path="/signin" element={<LoginPage />} />
          <Route path="/unauthorized" element={<UnauthorizedPage />} />

          {/* Protected routes */}
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <DashboardPage />
              </ProtectedRoute>
            }
          />

          {/* Admin-only */}
          <Route
            path="/admin/users"
            element={
              <ProtectedRoute requiredRole={["admin"]}>
                <div>Admin Users Management</div>
              </ProtectedRoute>
            }
          />

          {/* PM-only */}
          <Route
            path="/pm/projects"
            element={
              <ProtectedRoute requiredRole={["pm"]}>
                <div>PM Project Dashboard</div>
              </ProtectedRoute>
            }
          />

          {/* Employee-only */}
          <Route
            path="/employee/tasks"
            element={
              <ProtectedRoute requiredRole={["employee"]}>
                <div>Employee Task Board</div>
              </ProtectedRoute>
            }
          />

          {/* Role-specific redirects */}
          <Route path="/admin" element={<Navigate to="/dashboard" replace />} />
          <Route path="/pm" element={<Navigate to="/dashboard" replace />} />
          <Route
            path="/employee"
            element={<Navigate to="/dashboard" replace />}
          />

          {/* Catch-all */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </Router>
  );
}

export default App;
