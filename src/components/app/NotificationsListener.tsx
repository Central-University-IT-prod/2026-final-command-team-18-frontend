import { useEffect } from "react";

import {
  useNotifications,
  useNotificationsBrandName,
} from "@/store/notifications";
import type { ApiBrandNotification } from "@/types/brand-api.type";

const shownNotificationKeys = new Set<string>();

function getNotificationKey(notification: ApiBrandNotification) {
  return `${notification.alert_id}:${notification.message_count}:${notification.threshold}`;
}

export function NotificationsListener() {
  const notifications = useNotifications();
  const brandName = useNotificationsBrandName();

  useEffect(() => {
    if (notifications.length === 0) {
      shownNotificationKeys.clear();
      return;
    }

    if (typeof window === "undefined" || !("Notification" in window)) {
      return;
    }

    const notify = () => {
      notifications.forEach((notification) => {
        const key = getNotificationKey(notification);

        if (shownNotificationKeys.has(key)) {
          return;
        }

        shownNotificationKeys.add(key);

        const brandLabel = brandName ? `Бренд "${brandName}". ` : "";
        const browserNotification = new Notification("Новое уведомление", {
          body: `${brandLabel}Пришло: ${notification.message_count} сообщений при пороге ${notification.threshold}.`,
          tag: key,
        });

        browserNotification.onclick = () => {
          window.focus();
          browserNotification.close();
        };
      });
    };

    if (Notification.permission === "granted") {
      notify();
      return;
    }

    if (Notification.permission === "default") {
      void Notification.requestPermission().then((permission) => {
        if (permission === "granted") {
          notify();
        }
      });
    }
  }, [notifications, brandName]);

  return null;
}
