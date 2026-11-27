import { CategoryIllustration } from "./CategoryIllustration";
import { Icon } from "../ui/Icon";
import { Link } from "react-router-dom";
import type { EventItem } from "../../types";
import { eventDateLabel } from "../../utils/dates";
import { readableTextColor } from "../../utils/eventColors";
/** Keep the selected color, consistent media area, and aligned actions. */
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
      className="group flex h-full min-w-0 flex-col overflow-hidden rounded-2xl border border-black/10 shadow-sm transition hover:-translate-y-1 hover:shadow-lg focus-within:outline-2 focus-within:outline-violet-500"
      style={{ backgroundColor: color, color: foreground }}
    >
      <button
        type="button"
        onClick={onClick}
        className="flex w-full flex-1 cursor-pointer flex-col text-left"
        aria-label={`Ver evento ${event.title}`}
      >
        <div
          className="relative h-36 w-full shrink-0 overflow-hidden sm:h-40"
          style={{ backgroundColor: "rgba(0,0,0,0.10)" }}
        >
          {event.imageUrl ? (
            <img
              src={event.imageUrl}
              alt=""
              className="absolute inset-0 block h-full w-full object-cover transition group-hover:scale-105"
            />
          ) : event.illustrationIndex === -1 ? (
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-linear-to-br from-white/10 to-transparent"
            />
          ) : (
            <CategoryIllustration
              category={event.category}
              title={event.title}
              index={event.illustrationIndex}
            />
          )}
        </div>
        <div className="flex w-full flex-1 flex-col gap-2.5 p-4">
          <span
            className="w-fit rounded-full px-2.5 py-1 text-xs font-semibold"
            style={{
              backgroundColor:
                foreground === "#ffffff" ? "#00000026" : "#ffffff40",
            }}
          >
            {event.category}
          </span>
          <h3 className="min-h-12 break-words text-base leading-6 font-bold">
            {event.title}
          </h3>
          <p className="flex items-start gap-2 text-sm">
            <Icon
              name="calendar"
              className="mt-0.5 shrink-0"
              width="16"
              height="16"
            />
            <span className="min-w-0 break-words">{eventDateLabel(event)}</span>
          </p>
          <p className="flex min-h-10 items-start gap-2 break-words text-sm">
            <Icon name="pin" className="shrink-0" width="16" height="16" />
            <span className="min-w-0 break-words">
              {event.location || "Por confirmar"}
            </span>
          </p>
          <div
            className="mt-auto border-t pt-3 text-sm font-semibold"
            style={{
              borderColor: foreground === "#ffffff" ? "#ffffff55" : "#11182755",
            }}
          >
            {event.attending ? "✓ Asistiré" : "Ver evento →"}
          </div>
        </div>
      </button>
      <div className="px-4 pb-4 text-xs [overflow-wrap:anywhere]">
        <span>Organizado por </span>
        {event.owned && !event.group ? (
          <strong>ti</strong>
        ) : (
          <Link
            to={event.group ? "/groups" : `/profile/${encodeURIComponent(event.ownerId)}`}
            className="font-semibold underline underline-offset-2 focus-visible:outline-2 focus-visible:outline-offset-2"
            style={{ color: foreground }}
          >
            {event.group?.name ?? event.ownerName}
          </Link>
        )}
      </div>
    </article>
  );
}
