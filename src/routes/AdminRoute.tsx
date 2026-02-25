import { Navigate } from "react-router-dom";
import { ReactNode } from "react";

interface Props {
  children: ReactNode;
}

const AdminRoute = ({ children }: Props) => {
  const token = localStorage.getItem("admin_token");
  const admin = localStorage.getItem("admin");

  if (!token || !admin) {
    return <Navigate to="/admin/login" replace />;
  }

  try {
    const parsedAdmin = JSON.parse(admin);

    if (parsedAdmin.role !== "admin") {
      return <Navigate to="/admin/login" replace />;
    }
  } catch {
    return <Navigate to="/admin/login" replace />;
  }

  return <>{children}</>;
};

export default AdminRoute;
