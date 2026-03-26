export type ApiEnvelope<T> = {
  error: string;
  result: T | null;
  details?: Array<{
    field: string;
    rule: string;
    param?: string;
  }>;
};

export type HealthResponse = {
  status: "ok";
};

export type SignUpRequest = {
  name: string;
  email: string;
  password: string;
};

export type SignUpResponse = {
  id?: number;
  success: boolean;
};

export type LoginRequest = {
  email: string;
  password: string;
};

export type LoginResponse = {
  success: boolean;
};

export type LogoutResponse = {
  success: boolean;
};

export type GetProfileResponse = {
  id: number;
  name: string;
  email: string;
  created_at: string;
};
