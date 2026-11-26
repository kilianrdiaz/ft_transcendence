import { useState } from "react";
import type { ApiFriend } from "../../services/friends";
import { Modal } from "../ui/Modal";
import { Button } from "../ui/Controls";
import { FriendChecklist } from "./FriendChecklist";

/** Pick friends that are not in the group yet. */
export function AddMembersDialog({
  friends,
  busy,
  onAdd,
  onClose,
}: {
  friends: ApiFriend[];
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
        empty="Todos tus amigos ya están en el grupo."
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
