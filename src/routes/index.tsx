import { createFileRoute } from "@tanstack/react-router";
import { Navigate } from "@/lib/router-compat";
import { useAuth } from "@/contexts/AuthContext";
import Landing from "@/pages/Landing";

// Home route that shows Landing when signed out, redirects to dashboard when signed in
const HomeRoute = () => {
  const { user, loading } = useAuth();

  if (loading) {
    return <div className="min-h-screen bg-background" />;
  }

  return user ? <Navigate to="/dashboard" replace /> : <Landing />;
};

export const Route = createFileRoute("/")({
  component: () => <HomeRoute />,
});
