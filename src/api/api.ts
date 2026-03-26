import axios from "axios";

import {
  reset as resetPerson,
  setCreatedAt,
  setEmail,
  setId,
  setLogin,
} from "@/store/person";
import { resetNotifications } from "@/store/notifications";
import type {
  ApiEnvelope,
  GetProfileResponse,
  HealthResponse,
  LoginRequest,
  LoginResponse,
  LogoutResponse,
  SignUpRequest,
  SignUpResponse,
} from "@/types/api.type";
import type {
  ApiBrand,
  CreateBrandRequest,
  CreateBrandResponse,
  CreateBrandSourceRequest,
  CreateBrandSourceResponse,
  DeleteBrandResponse,
  DeleteBrandSourceResponse,
  GetBrandGraphParams,
  GetBrandGraphResponse,
  GetBrandTopicMessagesResponse,
  ListBrandSourcesResponse,
  ListBrandTopicsParams,
  ListBrandTopicsResponse,
  ListBrandsResponse,
  RestartBrandTopicsResponse,
  UpdateBrandRequest,
  UpdateBrandResponse,
} from "@/types/brand-api.type";

const DEFAULT_BASE_URL = "http://localhost:8080/v1";

export const API_BASE_URL =
  import.meta.env.VITE_API_URL?.toString().trim() || DEFAULT_BASE_URL;

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

function assertApiResult<T>(data: ApiEnvelope<T>, fallbackMessage: string): T {
  if (!data) {
    throw new Error(fallbackMessage);
  }

  if (data.error) {
    throw new Error(data.error);
  }

  if (data.result === null || data.result === undefined) {
    throw new Error(fallbackMessage);
  }

  return data.result;
}

function getAxiosErrorMessage(error: unknown, fallbackMessage: string): never {
  if (axios.isAxiosError(error)) {
    const payload = error.response?.data as
      | { detail?: string }
      | string
      | undefined;
    const message = typeof payload === "string" ? payload : payload?.detail;
    throw new Error(message || fallbackMessage);
  }

  throw new Error("Неизвестная ошибка");
}

export async function health(): Promise<HealthResponse | undefined> {
  try {
    const { data } = await apiClient.get<HealthResponse>("/healthz");

    if (!data || data.status !== "ok") {
      throw new Error("Проверка состояния сервиса не пройдена");
    }

    return data;
  } catch (error) {
    getAxiosErrorMessage(error, "Проверка состояния сервиса не пройдена");
  }
}

export async function registration(
  payload: SignUpRequest,
): Promise<SignUpResponse | undefined> {
  try {
    const { data } = await apiClient.post<ApiEnvelope<SignUpResponse>>(
      "/auth/signup",
      payload,
    );
    const result = assertApiResult(data, "Не удалось зарегистрироваться");

    if (!result.success) {
      throw new Error("Не удалось зарегистрироваться");
    }

    await aboutMe();
    return result;
  } catch (error) {
    if (axios.isAxiosError(error) && error.response?.status === 409) {
      throw new Error("Пользователь уже существует");
    }

    getAxiosErrorMessage(error, "Не удалось зарегистрироваться");
  }
}

export async function authorization(
  payload: LoginRequest,
): Promise<LoginResponse | undefined> {
  try {
    const { data } = await apiClient.post<ApiEnvelope<LoginResponse>>(
      "/auth/login",
      payload,
    );
    const result = assertApiResult(data, "Не удалось войти");

    if (!result.success) {
      throw new Error("Не удалось войти");
    }

    await aboutMe();
    return result;
  } catch (error) {
    if (axios.isAxiosError(error) && error.response?.status === 401) {
      throw new Error("Неверный email или пароль");
    }

    getAxiosErrorMessage(error, "Не удалось войти");
  }
}

export async function aboutMe(): Promise<GetProfileResponse | undefined> {
  try {
    const { data } =
      await apiClient.get<ApiEnvelope<GetProfileResponse>>("/me");
    const result = assertApiResult(data, "Профиль не найден");

    setId(result.id);
    setLogin(result.name);
    setEmail(result.email);
    setCreatedAt(result.created_at);

    return result;
  } catch (error) {
    getAxiosErrorMessage(error, "Профиль не найден");
  }
}

export async function logout(): Promise<LogoutResponse | undefined> {
  try {
    const { data } =
      await apiClient.post<ApiEnvelope<LogoutResponse>>("/auth/logout");
    const result = assertApiResult(data, "Не удалось выйти из аккаунта");

    if (!result.success) {
      throw new Error("Не удалось выйти из аккаунта");
    }

    resetPerson();
    resetNotifications();
    return result;
  } catch (error) {
    getAxiosErrorMessage(error, "Не удалось выйти из аккаунта");
  }
}

export async function listBrands(): Promise<ListBrandsResponse | undefined> {
  try {
    const { data } =
      await apiClient.get<ApiEnvelope<ListBrandsResponse>>("/brands");

    return assertApiResult(data, "Бренды не найдены");
  } catch (error) {
    if (axios.isAxiosError(error) && error.response?.status === 401) {
      throw new Error("Требуется авторизация");
    }

    getAxiosErrorMessage(error, "Бренды не найдены");
  }
}

export async function createBrand(
  payload: CreateBrandRequest,
): Promise<CreateBrandResponse | undefined> {
  try {
    const { data } = await apiClient.post<ApiEnvelope<CreateBrandResponse>>(
      "/brands",
      payload,
    );

    return assertApiResult(data, "Не удалось создать бренд");
  } catch (error) {
    if (axios.isAxiosError(error) && error.response?.status === 401) {
      throw new Error("Требуется авторизация");
    }

    getAxiosErrorMessage(error, "Не удалось создать бренд");
  }
}

export async function updateBrand(
  brandId: number,
  payload: UpdateBrandRequest,
): Promise<UpdateBrandResponse | undefined> {
  try {
    const { data } = await apiClient.put<ApiEnvelope<UpdateBrandResponse>>(
      `/brands/${brandId}`,
      payload,
    );

    return assertApiResult(data, "Не удалось обновить бренд");
  } catch (error) {
    if (axios.isAxiosError(error)) {
      if (error.response?.status === 401) {
        throw new Error("Требуется авторизация");
      }

      if (error.response?.status === 404) {
        throw new Error("Бренд не найден");
      }
    }

    getAxiosErrorMessage(error, "Не удалось обновить бренд");
  }
}

export async function deleteBrand(
  brandId: number,
): Promise<DeleteBrandResponse | undefined> {
  try {
    const { data } = await apiClient.delete<ApiEnvelope<DeleteBrandResponse>>(
      `/brands/${brandId}`,
    );

    return assertApiResult(data, "Не удалось удалить бренд");
  } catch (error) {
    if (axios.isAxiosError(error)) {
      if (error.response?.status === 401) {
        throw new Error("Требуется авторизация");
      }

      if (error.response?.status === 404) {
        throw new Error("Бренд не найден");
      }
    }

    getAxiosErrorMessage(error, "Не удалось удалить бренд");
  }
}

export async function getBrand(id: number): Promise<ApiBrand | undefined> {
  try {
    const { data } =
      await apiClient.get<ApiEnvelope<ApiBrand>>(`/brands/${id}`);
    return assertApiResult(data, "Бренд не найден");
  } catch (error) {
    if (axios.isAxiosError(error) && error.response?.status === 401) {
      throw new Error("Требуется авторизация");
    }

    getAxiosErrorMessage(error, "Бренд не найден");
  }
}

export async function listBrandTopics(
  brandId: number,
  params?: ListBrandTopicsParams,
): Promise<ListBrandTopicsResponse | undefined> {
  try {
    const { data } = await apiClient.get<ApiEnvelope<ListBrandTopicsResponse>>(
      `/brands/${brandId}/topics`,
      { params },
    );

    return assertApiResult(data, "Темы не найдены");
  } catch (error) {
    if (axios.isAxiosError(error)) {
      if (error.response?.status === 401) {
        throw new Error("Требуется авторизация");
      }

      if (error.response?.status === 404) {
        throw new Error("Бренд не найден");
      }
    }

    getAxiosErrorMessage(error, "Темы не найдены");
  }
}

export async function restartBrandTopics(
  brandId: number,
): Promise<RestartBrandTopicsResponse | undefined> {
  try {
    const { data } = await apiClient.post<
      ApiEnvelope<RestartBrandTopicsResponse>
    >(`/brands/${brandId}/topics/restart`);

    return assertApiResult(data, "Не удалось перезапустить обработку тем");
  } catch (error) {
    if (axios.isAxiosError(error)) {
      if (error.response?.status === 401) {
        throw new Error("Требуется авторизация");
      }

      if (error.response?.status === 404) {
        throw new Error("Бренд не найден");
      }
    }

    getAxiosErrorMessage(error, "Не удалось перезапустить обработку тем");
  }
}

export async function getBrandGraph(
  brandId: number,
  params?: GetBrandGraphParams,
): Promise<GetBrandGraphResponse | undefined> {
  try {
    const { data } = await apiClient.get<ApiEnvelope<GetBrandGraphResponse>>(
      `/brands/${brandId}/graph`,
      { params },
    );

    return assertApiResult(data, "Не удалось загрузить график бренда");
  } catch (error) {
    if (axios.isAxiosError(error)) {
      if (error.response?.status === 401) {
        throw new Error("Требуется авторизация");
      }

      if (error.response?.status === 404) {
        throw new Error("Бренд не найден");
      }
    }

    getAxiosErrorMessage(error, "Не удалось загрузить график бренда");
  }
}

export async function getBrandTopicMessages(
  brandId: number,
  topicId: number,
): Promise<GetBrandTopicMessagesResponse | undefined> {
  try {
    const { data } = await apiClient.get<
      ApiEnvelope<GetBrandTopicMessagesResponse>
    >(`/brands/${brandId}/topics/${topicId}`);

    return assertApiResult(data, "Инфоповоды не найдены");
  } catch (error) {
    if (axios.isAxiosError(error)) {
      if (error.response?.status === 401) {
        throw new Error("Требуется авторизация");
      }

      if (error.response?.status === 404) {
        throw new Error("Бренд не найден");
      }
    }

    getAxiosErrorMessage(error, "Инфоповоды не найдены");
  }
}

export async function listBrandSources(
  brandId: number,
): Promise<ListBrandSourcesResponse | undefined> {
  try {
    const { data } = await apiClient.get<ApiEnvelope<ListBrandSourcesResponse>>(
      `/brands/${brandId}/sources`,
    );

    return assertApiResult(data, "Не удалось загрузить источники бренда");
  } catch (error) {
    if (axios.isAxiosError(error)) {
      if (error.response?.status === 401) {
        throw new Error("Требуется авторизация");
      }

      if (error.response?.status === 404) {
        throw new Error("Бренд не найден");
      }
    }

    getAxiosErrorMessage(error, "Не удалось загрузить источники бренда");
  }
}

export async function createBrandSource(
  brandId: number,
  payload: CreateBrandSourceRequest,
): Promise<CreateBrandSourceResponse | undefined> {
  try {
    const { data } = await apiClient.post<
      ApiEnvelope<CreateBrandSourceResponse>
    >(`/brands/${brandId}/sources`, payload);

    return assertApiResult(data, "Не удалось добавить источник бренда");
  } catch (error) {
    if (axios.isAxiosError(error)) {
      if (error.response?.status === 401) {
        throw new Error("Требуется авторизация");
      }

      if (error.response?.status === 404) {
        throw new Error("Бренд не найден");
      }
    }

    getAxiosErrorMessage(error, "Не удалось добавить источник бренда");
  }
}

export async function deleteBrandSource(
  brandId: number,
  sourceId: number,
): Promise<DeleteBrandSourceResponse | undefined> {
  try {
    const { data } = await apiClient.delete<
      ApiEnvelope<DeleteBrandSourceResponse>
    >(`/brands/${brandId}/sources/${sourceId}`);

    return assertApiResult(data, "Не удалось отключить источник бренда");
  } catch (error) {
    if (axios.isAxiosError(error)) {
      if (error.response?.status === 401) {
        throw new Error("Требуется авторизация");
      }

      if (error.response?.status === 404) {
        throw new Error("Бренд или источник не найден");
      }
    }

    getAxiosErrorMessage(error, "Не удалось отключить источник бренда");
  }
}
