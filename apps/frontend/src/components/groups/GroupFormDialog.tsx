import { useState, type FormEvent } from "react";
import type { ApiFriend } from "../../services/friends";
import { Modal } from "../ui/Modal";
import { Button, Field, Input } from "../ui/Controls";
import { ImagePicker } from "../ui/ImagePicker";
import { field } from "../ui/styles";
import { FriendChecklist } from "./FriendChecklist";

export type GroupFormValues = {
  name: string;
  description: string;
  imageUrl: string | null;
  memberIds: string[];
};

/** Create (no initial values, with friend picker) or edit a group. */
export function GroupFormDialog({
  initial,
  friends = [],
  busy,
  onSave,
  onClose,
}: {
  initial?: { name: string; description: string | null; imageUrl: string | null };
  friends?: ApiFriend[];
  busy: boolean;
  onSave: (data: GroupFormValues) => void;
  onClose: () => void;
}) {
  const [name, setName] = useState(initial?.name ?? "");
  const [description, setDescription] = useState(initial?.description ?? "");
  const [imageUrl, setImageUrl] = useState(initial?.imageUrl ?? null);
  const [memberIds, setMemberIds] = useState<string[]>([]);
  function submit(e: FormEvent) {
    e.preventDefault();
    onSave({
      name: name.trim(),
      description: description.trim(),
      imageUrl,
      memberIds,
    });
  }
  return (
    <Modal
      title={initial ? "Editar grupo" : "Nuevo grupo"}
      onClose={onClose}
      busy={busy}
    >
      <form className="grid gap-4" onSubmit={submit}>
        <ImagePicker
          label="Foto del grupo"
          aspect="square"
          value={imageUrl}
          onChange={(v) => setImageUrl(v ?? null)}
        />
        <Field label="Nombre">
          <Input
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={50}
            required
          />
        </Field>
        <Field label="Descripción (opcional)">
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            maxLength={300}
            rows={3}
            className={field}
          />
        </Field>
        {!initial && (
          <fieldset className="rounded-xl border border-slate-200 p-3 dark:border-slate-700">
            <legend className="px-1 text-sm font-semibold">
              Añadir amigos{" "}
              <span className="font-normal text-slate-500">(opcional)</span>
            </legend>
            <FriendChecklist
              friends={friends}
              selected={memberIds}
              onChange={setMemberIds}
              empty="Añade amigos desde Amigos para poder meterlos en el grupo."
            />
          </fieldset>
        )}
        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={onClose} disabled={busy}>
            Cancelar
          </Button>
          <Button type="submit" disabled={busy || !name.trim()}>
            {initial ? "Guardar" : "Crear grupo"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
