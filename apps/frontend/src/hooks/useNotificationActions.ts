import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useApp } from "../app/AppProvider";
import { useRealtime } from "../app/RealtimeProvider";
import {
  notificationsApi,
  type ApiNotification,
} from "../services/notifications";

export function useNotificationActions(after?: () => void) {
  const { reload } = useRealtime();
  const { openEvent } = useApp();
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function mark(item?: ApiNotification, open = false) {
    setBusy(true);
    setError("");
    try {
      if (!item) await notificationsApi.readAll();
      else if (!item.readAt) await notificationsApi.read(item.id);
      await reload();
      after?.();
      if (open && item) {
        if (item.type.startsWith("FRIEND")) navigate("/friends");
        else if (
          item.type.startsWith("GROUP") &&
          item.type !== "GROUP_EVENT_CREATED"
        )
          navigate("/groups");
        else {
          navigate("/my-events");
          if (
            typeof item.data?.eventId === "string" &&
            !["EVENT_DELETED", "EVENT_REMOVED"].includes(item.type)
          )
            openEvent(item.data.eventId);
        }
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "No se pudo actualizar");
    } finally {
      setBusy(false);
    }
  }
  return { mark, busy, error };
}
