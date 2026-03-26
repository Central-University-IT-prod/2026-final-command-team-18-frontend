export const PATHS = {
  BRANDS: "/brands",
  BRAND: "/brands/:id",
  AUTH: "/auth",
  REGISTER: "/register",
  ADMIN: "/admin",
};

export const getBrandPath = (id: string | number) => `/brands/${id}`;
