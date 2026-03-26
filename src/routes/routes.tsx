import { Navigate, Route, Routes } from "react-router-dom";
import { PATHS } from "../config/paths";
import { AdminPage } from "@/pages/Admin";
import { BrandPage } from "@/pages/Brand";
import { BrandsPage } from "@/pages/Brands";
import { LoginPage } from "@/pages/Login";
import { RegisterPage } from "@/pages/Register";

export function AppRouter() {
  const navigations = [
    { path: PATHS.BRANDS, element: <BrandsPage /> },
    { path: PATHS.BRAND, element: <BrandPage /> },
    { path: PATHS.ADMIN, element: <AdminPage /> },
    { path: PATHS.AUTH, element: <LoginPage /> },
    { path: PATHS.REGISTER, element: <RegisterPage /> },
  ] as const;

  return (
    <Routes>
      <Route path="/" element={<Navigate to={PATHS.BRANDS} replace />} />
      {navigations.map(({ path, element }) => (
        <Route key={path} path={path} element={element} />
      ))}
    </Routes>
  );
}
