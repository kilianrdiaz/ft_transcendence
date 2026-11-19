import { CategoryIllustration } from "./CategoryIllustration";
import { Icon } from "../ui/Icon";
import { Link } from "react-router-dom";
import type { EventItem } from "../../types";
import { shortDate } from "../../utils/dates";
import { readableTextColor } from "../../utils/eventColors";
/** The entire card uses the user's selected color; text is computed for WCAG contrast. */
export function EventCard({
  event,
  onClick,
}: {
  event: EventItem;
  onClick: () => void;
}) {
  const color = /^#[0-9a-f]{6}$/i.test(event.color) ? event.color : "#7c3aed";
  const foreground = readableTextColor(color);
  return (
    <article
      className="group min-w-0 overflow-hidden rounded-2xl border border-black/10 shadow-sm transition hover:-translate-y-1 hover:shadow-lg focus-within:outline-2 focus-within:outline-violet-500"
      style={{ backgroundColor: color, color: foreground }}
    >
      <button
        type="button"
        onClick={onClick}
        className="block w-full cursor-pointer text-left"
        aria-label={`Ver evento ${event.title}`}
      >
        {(event.imageUrl || event.illustrationIndex !== -1) && (
          <div
            className="relative h-40 sm:h-44 w-full overflow-hidden"
            style={{ backgroundColor: "rgba(0,0,0,0.12)" }}
          >
            {event.imageUrl ? (
              <img
                src={event.imageUrl}
                alt=""
                className="absolute inset-0 block h-full w-full object-cover transition group-hover:scale-105"
              />
            ) : (
              <CategoryIllustration
                category={event.category}
                title={event.title}
                index={event.illustrationIndex}
              />
            )}
          </div>
        )}
        <div className="space-y-2.5 p-4">
          <span
            className="inline-flex rounded-lg px-2.5 py-1 text-xs font-semibold"
            style={{ backgroundColor: "rgba(128,128,128,0.16)" }}
          >
            {event.category}
          </span>
          <h3 className="break-words text-base font-bold">{event.title}</h3>
          <p className="flex items-center gap-2 text-sm">
            <Icon name="calendar" className="shrink-0" width="16" height="16" />{" "}
            {shortDate(event.date)} · {event.time}
          </p>
          <p className="flex items-start gap-2 break-words text-sm">
            <Icon name="pin" className="shrink-0" width="16" height="16" />
            <span className="min-w-0 break-words">
              {event.location || "Por confirmar"}
            </span>
          </p>
          <div
            className="border-t pt-3 text-sm font-semibold"
            style={{
              borderColor: foreground === "#ffffff" ? "#ffffff55" : "#11182755",
            }}
          >
            {event.attending ? "✓ Asistiré" : "Ver evento →"}
          </div>
        </div>
      </button>
      <div className="px-4 pb-4 text-xs">
        <span>Organizado por </span>
        <Link
          to={`/profile/${encodeURIComponent(event.ownerId)}`}
          className="font-semibold underline underline-offset-2 focus-visible:outline-2 focus-visible:outline-offset-2"
          style={{ color: foreground }}
        >
          {event.ownerName}
        </Link>
      </div>
    </article>
  );
}
