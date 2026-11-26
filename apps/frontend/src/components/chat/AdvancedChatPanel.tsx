import { useState, useEffect } from "react";
import { Button, Notice } from "../ui/Controls";
import { http } from "../../services/http";
import { useConfirm } from "../../app/ConfirmProvider"; // en pages/: "../app/ConfirmProvider"
export function AdvancedChatPanel({
  peerId,
  peerName,
}: {
  peerId: string;
  peerName: string;
}) {
  const ask = useConfirm();
  const [blocked, setBlocked] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => {
    let live = true;
    setLoaded(false);
    setError("");
    http<{ blocked: boolean }>(`/users/${encodeURIComponent(peerId)}/block`)
      .then((r) => {
        if (live) {
          setBlocked(r.blocked);
          setLoaded(true);
        }
      })
      .catch((e) => {
        if (live)
          setError(
            e instanceof Error ? e.message : "No se pudo consultar el bloqueo",
          );
      });
    return () => {
      live = false;
    };
  }, [peerId]);
  async function toggle() {
    if (!loaded || busy) return;
    if (
      !blocked &&
      !(await ask({
        title: `¿Bloquear a ${peerName}?`,
        message: "No podrá enviarte mensajes.",
        confirmLabel: "Bloquear",
        danger: true,
      }))
    )
      return;
    setBusy(true);
    setError("");
    try {
      await http<void>(`/users/${encodeURIComponent(peerId)}/block`, {
        method: blocked ? "DELETE" : "POST",
      });
      setBlocked(!blocked);
    } catch (e) {
      setError(
        e instanceof Error ? e.message : "No se pudo actualizar el bloqueo",
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="ml-auto">
      <Button
        variant="secondary"
        disabled={busy || !loaded}
        onClick={() => void toggle()}
      >
        {blocked ? "Desbloquear" : "Bloquear"}
      </Button>
      {error && <Notice error>{error}</Notice>}
    </div>
  );
}
