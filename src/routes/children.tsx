import { createFileRoute } from "@tanstack/react-router";
import { Navigate } from "@/lib/router-compat";

export const Route = createFileRoute("/children")({
  component: () => <Navigate to="/settings" replace />,
});
