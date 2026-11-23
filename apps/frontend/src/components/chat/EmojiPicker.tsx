import { useState } from "react";
const emojis = [
  "😀",
  "😂",
  "🥰",
  "😍",
  "😊",
  "🥳",
  "👍",
  "🙌",
  "👏",
  "❤️",
  "🔥",
  "✨",
  "🎉",
  "🍕",
  "☕",
  "🎾",
  "🏃",
  "✈️",
  "🎵",
  "😎",
  "🤔",
  "👋",
  "💜",
  "✅",
  "😅",
  "😭",
  "🤩",
  "🤗",
  "😴",
  "🤞",
  "🙏",
  "💪",
  "🎂",
  "🍔",
  "🌞",
  "🌴",
  "🎬",
  "🎧",
  "🚗",
  "📅",
  "⭐",
  "💯",
];
export function EmojiPicker({
  onSelect,
  disabled,
}: {
  onSelect: (emoji: string) => void;
  disabled: boolean;
}) {
  const [open, setOpen] = useState(false);
  return (
    <div
      className="relative shrink-0"
      onKeyDown={(e) => {
        if (e.key === "Escape") setOpen(false);
      }}
    >
      <button
        type="button"
        aria-label="Elegir emoji"
        aria-expanded={open}
        disabled={disabled}
        className="grid size-10 place-items-center rounded-xl border border-slate-300 dark:border-slate-700"
        onClick={() => setOpen((v) => !v)}
      >
        <svg
          width="22"
          height="22"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.7"
        >
          <circle cx="12" cy="12" r="9" />
          <path d="M8 14c2 3 6 3 8 0" />
          <path strokeLinecap="round" d="M9 9h.1M15 9h.1" />
        </svg>
      </button>
      {open && !disabled && (
        <div className="absolute bottom-full left-0 z-20 mb-2 w-[min(245px,65vw)] rounded-xl border border-slate-200 bg-white p-2 shadow-lg dark:border-slate-700 dark:bg-slate-900">
          <div className="mb-2 flex justify-between text-xs">
            <span>Emojis</span>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Cerrar emojis"
            >
              ×
            </button>
          </div>
          <div className="grid grid-cols-6 gap-1">
            {emojis.map((e) => (
              <button
                type="button"
                key={e}
                className="rounded p-1 text-lg hover:bg-violet-100 dark:hover:bg-slate-700"
                onClick={() => onSelect(e)}
              >
                {e}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
