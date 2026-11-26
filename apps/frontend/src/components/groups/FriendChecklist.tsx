import type { ApiFriend } from "../../services/friends";
import { Avatar } from "../ui/Avatar";
import { muted } from "../ui/styles";

/** Checkbox list of friends, shared by the group dialogs. */
export function FriendChecklist({
  friends,
  selected,
  onChange,
  empty,
}: {
  friends: ApiFriend[];
  selected: string[];
  onChange: (ids: string[]) => void;
  empty: string;
}) {
  const toggle = (id: string) =>
    onChange(
      selected.includes(id)
        ? selected.filter((x) => x !== id)
        : [...selected, id],
    );
  if (friends.length === 0) return <p className={muted}>{empty}</p>;
  return (
    <div className="grid max-h-60 gap-1 overflow-y-auto sm:grid-cols-2">
      {friends.map((f) => (
        <label
          key={f.id}
          className="flex cursor-pointer items-center gap-2 rounded-xl px-2 py-2 hover:bg-violet-50 dark:hover:bg-slate-800"
        >
          <input
            type="checkbox"
            checked={selected.includes(f.id)}
            onChange={() => toggle(f.id)}
            className="size-4 accent-violet-600"
          />
          <Avatar name={f.displayName} imageUrl={f.avatarUrl} />
          <span className="min-w-0 truncate text-sm">{f.displayName}</span>
        </label>
      ))}
    </div>
  );
}
