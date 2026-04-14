import { Outlet, useLocation } from "react-router";

export default function Root() {
  const location = useLocation();
  
  // Public routes without layout
  const publicRoutes = ["/", "/register", "/verify-email", "/mfa", "/password-reset", "/new-password"];
  const isPublicRoute = publicRoutes.includes(location.pathname);

  if (isPublicRoute) {
    return <Outlet />;
  }

  return <Outlet />;
}
