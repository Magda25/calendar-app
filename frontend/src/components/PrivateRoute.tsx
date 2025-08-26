import React, { JSX } from "react";
import { Navigate } from "react-router-dom";
import { useAuthUser } from "../hooks/useAuthUser";

type Props = { children: JSX.Element };

const PrivateRoute: React.FC<Props> = ({ children }) => {
  const { data: user, isLoading } = useAuthUser();

  if (isLoading) return <p>Loading...</p>;
  if (!user) return <Navigate to="/login" replace />;

  return children;
};

export default PrivateRoute;
