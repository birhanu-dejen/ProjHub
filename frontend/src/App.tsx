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
import UnauthorizedPage from "./pages/UnauthorizedPage"; // Add this
import { AuthProvider } from "./contexts/auth-context";
import { ProtectedRoute } from "./components/auth/protected-route";

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          {/* Public routes */}
          <Route path="/" element={<HomePage />} />
          <Route path="/signup" element={<SignupPage />} />
          <Route path="/signin" element={<LoginPage />} />
          <Route path="/unauthorized" element={<UnauthorizedPage />} />

          {/* Protected dashboard route */}
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <DashboardPage />
              </ProtectedRoute>
            }
          />

          {/* Admin-only route example */}
          <Route
            path="/admin/users"
            element={
              <ProtectedRoute requiredRole={["admin"]}>
                {/* Your admin users component */}
                <div>Admin Users Management</div>
              </ProtectedRoute>
            }
          />

          {/* Role-specific redirects for backward compatibility */}
          <Route path="/admin" element={<Navigate to="/dashboard" replace />} />
          <Route
            path="/manager"
            element={<Navigate to="/dashboard" replace />}
          />
          <Route
            path="/employee"
            element={<Navigate to="/dashboard" replace />}
          />

          {/* Catch-all route */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
