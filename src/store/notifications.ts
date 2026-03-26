import { create } from "zustand";

import type { ApiBrandNotification } from "@/types/brand-api.type";

type NotificationsState = {
  brandId: number | null;
  brandName: string | null;
  notifications: ApiBrandNotification[];
  resetNotifications: () => void;
  setNotifications: (
    notifications: ApiBrandNotification[],
    brandId?: number | null,
    brandName?: string | null,
  ) => void;
  updateNotifications: (
    notifications: ApiBrandNotification[],
    brandId?: number | null,
    brandName?: string | null,
  ) => void;
};

const useNotificationsStore = create<NotificationsState>()((set) => ({
  brandId: null,
  brandName: null,
  notifications: [],
  resetNotifications: () =>
    set({ brandId: null, brandName: null, notifications: [] }),
  setNotifications: (notifications, brandId = null, brandName = null) =>
    set({ notifications, brandId, brandName }),
  updateNotifications: (notifications, brandId = null, brandName = null) =>
    set((state) => ({
      brandId,
      brandName,
      notifications:
        brandId !== null && brandId !== state.brandId
          ? [...notifications]
          : [...state.notifications, ...notifications],
    })),
}));

export const useNotifications = () =>
  useNotificationsStore((state) => state.notifications);

export const useNotificationsBrandId = () =>
  useNotificationsStore((state) => state.brandId);

export const useNotificationsBrandName = () =>
  useNotificationsStore((state) => state.brandName);

export const setNotifications = (
  notifications: ApiBrandNotification[],
  brandId?: number | null,
  brandName?: string | null,
) =>
  useNotificationsStore
    .getState()
    .setNotifications(notifications, brandId, brandName);

export const updateNotifications = (
  notifications: ApiBrandNotification[],
  brandId?: number | null,
  brandName?: string | null,
) =>
  useNotificationsStore
    .getState()
    .updateNotifications(notifications, brandId, brandName);

export const resetNotifications = () =>
  useNotificationsStore.getState().resetNotifications();
