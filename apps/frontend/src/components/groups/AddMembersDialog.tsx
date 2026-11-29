import { useState } from "react";
import type { ApiFriend } from "../../services/friends";
import { Modal } from "../ui/Modal";
import { Button } from "../ui/Controls";
import { FriendChecklist } from "./FriendChecklist";

export function AddMembersDialog({
  friends,
  hasFriends,
  busy,
  onAdd,
  onClose,
}: {
  friends: ApiFriend[];
  hasFriends: boolean;
  busy: boolean;
  onAdd: (userIds: string[]) => void;
  onClose: () => void;
}) {
  const [selected, setSelected] = useState<string[]>([]);
  return (
    <Modal title="Añadir miembros" onClose={onClose} busy={busy}>
      <FriendChecklist
        friends={friends}
        selected={selected}
        onChange={setSelected}
        empty={
          hasFriends
            ? "Todos tus amigos ya están en el grupo."
            : "Aún no tienes amigos. Añádelos desde la página Amigos."
        }
      />
      <div className="mt-5 flex justify-end gap-2">
        <Button variant="secondary" onClick={onClose} disabled={busy}>
          Cancelar
        </Button>
        <Button
          disabled={busy || selected.length === 0}
          onClick={() => onAdd(selected)}
        >
          Añadir{selected.length ? ` (${selected.length})` : ""}
        </Button>
      </div>
    </Modal>
  );
}
