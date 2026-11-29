import type { ApiFriend } from "../../services/friends";
import { Avatar } from "../ui/Avatar";
import { muted } from "../ui/styles";

export function FriendPicker({
  friends,
  selected,
  onChange,
}: {
  friends: ApiFriend[];
  selected: string[];
  onChange: (ids: string[]) => void;
}) {
  const toggle = (id: string) =>
    onChange(
      selected.includes(id)
        ? selected.filter((n) => n !== id)
        : [...selected, id],
    );
  return (
    <fieldset className="rounded-xl border border-slate-200 p-3 dark:border-slate-700">
      <legend className="px-1 text-sm font-semibold">
        Invitar amigos{" "}
        <span className="font-normal text-slate-500">(opcional)</span>
      </legend>
      {friends.length === 0 ? (
        <p className={muted}>
          Añade amigos desde Amigos para poder invitarlos.
        </p>
      ) : (
        <div className="grid gap-2 sm:grid-cols-2">
          {friends.map((friend) => (
            <label
              key={friend.id}
              className="flex cursor-pointer items-center gap-2 rounded-xl px-2 py-2 hover:bg-violet-50 dark:hover:bg-slate-800"
            >
              <input
                type="checkbox"
                checked={selected.includes(friend.id)}
                onChange={() => toggle(friend.id)}
                className="size-4 accent-violet-600"
              />
              <Avatar name={friend.displayName} imageUrl={friend.avatarUrl} />
              <span className="min-w-0 truncate text-sm">
                {friend.displayName}
              </span>
            </label>
          ))}
        </div>
      )}
      <p className="mt-2 text-xs text-slate-500">
        {selected.length} personas seleccionadas · invitaciones reales
      </p>
    </fieldset>
  );
}
