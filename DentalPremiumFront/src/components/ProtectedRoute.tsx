import React, { JSX } from "react";
import { Navigate } from "react-router-dom";
import { jwtDecode } from "jwt-decode";

interface JwtPayload {
  "http://schemas.microsoft.com/ws/2008/06/identity/claims/role"?:
    | string[]
    | string;
  exp?: number;
}

interface ProtectedRouteProps {
  children: JSX.Element;
  allowedRoles: string[]; // niz dozvoljenih uloga za pristup
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({
  children,
  allowedRoles,
}) => {
  const token = localStorage.getItem("token");

  if (!token) {
    return <Navigate to="/signin" replace />;
  }

  try {
    const decoded = jwtDecode<JwtPayload>(token);

    // Provera da li je token istekao
    if (decoded.exp && Date.now() / 1000 > decoded.exp) {
      localStorage.removeItem("token");
      return <Navigate to="/signin" replace />;
    }

    // Dobijanje uloga iz tokena – obrađivanje slučaja kad je vrednost string ili niz
    let roles: string[] = [];
    const tokenRole =
      decoded["http://schemas.microsoft.com/ws/2008/06/identity/claims/role"];
    if (!tokenRole) {
      return <Navigate to="/signin" replace />;
    } else if (typeof tokenRole === "string") {
      roles.push(tokenRole);
    } else if (Array.isArray(tokenRole)) {
      roles = tokenRole;
    }

    // Dodajte console logove radi debugging-a:
    console.log("Uloge iz tokena:", roles);
    console.log("Dopustive uloge:", allowedRoles);

    // Provera da li korisnik ima bar jednu od dozvoljenih uloga
    const hasPermission = allowedRoles.some((role) => roles.includes(role));
    if (!hasPermission) {
      return <Navigate to="/signin" replace />;
    }
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
  } catch (error) {
    return <Navigate to="/signin" replace />;
  }

  return children;
};

export default ProtectedRoute;
