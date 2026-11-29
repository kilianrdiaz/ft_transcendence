import { useMemo } from "react";
import { useApp } from "../../app/AppProvider";
import FullCalendar from "@fullcalendar/react";
import themePlugin from "@fullcalendar/react/themes/monarch";
import dayGridPlugin from "@fullcalendar/react/daygrid";
import timeGridPlugin from "@fullcalendar/react/timegrid";
import interactionPlugin from "@fullcalendar/react/interaction";
import esLocale from "@fullcalendar/react/locales/es";
import "@fullcalendar/react/skeleton.css";
import "@fullcalendar/react/themes/monarch/theme.css";
import "@fullcalendar/react/themes/monarch/palettes/purple.css";
import type { EventItem } from "../../types";
import { readableTextColor } from "../../utils/eventColors";
import { Icon, eventIcon } from "../ui/Icon";
import "../../styles/calendar.css";

const plugins = [themePlugin, dayGridPlugin, timeGridPlugin, interactionPlugin];
export function SocialCalendar({
  events,
  onEventClick,
  onDateClick,
}: {
  events: EventItem[];
  onEventClick: (id: string) => void;
  onDateClick: (date: string) => void;
}) {
  const { theme } = useApp();
  const calendarEvents = useMemo(
    () =>
      events.map((event) => {
        const color = /^#[0-9a-f]{6}$/i.test(event.color)
          ? event.color
          : "#7c3aed";
        return {
          id: event.id,
          title: event.title,
          start: `${event.date}T${event.time}:00`,
          end: `${event.endDate}T${event.endTime}:00`,
          color,
          contrastColor: readableTextColor(color),
          extendedProps: { category: event.category },
        };
      }),
    [events],
  );
  return (
    <div className="social-calendar min-w-0 max-w-full p-1 sm:p-4">
      <FullCalendar
        plugins={plugins}
        locales={[esLocale]}
        locale="es"
        colorScheme={theme}
        todayText="Hoy"
        monthText="Mes"
        weekTextLong="Semana"
        weekTextShort="Semana"
        dayText="Día"
        initialView={
          window.matchMedia("(max-width: 639px)").matches
            ? "timeGridDay"
            : "dayGridMonth"
        }
        headerToolbar={{
          left: "prev,next today",
          center: "title",
          right: "dayGridMonth,timeGridWeek,timeGridDay",
        }}
        toolbarClass="planly-toolbar"
        toolbarTitleClass="planly-toolbar-title"
        height="auto"
        fixedWeekCount={false}
        dayMaxEvents={3}
        nowIndicator
        firstDay={1}
        eventDisplay="block"
        events={calendarEvents}
        eventClick={(info) => onEventClick(info.event.id)}
        dateClick={(info) => onDateClick(info.dateStr.slice(0, 10))}
        eventContent={(info) => {
          const category = String(info.event.extendedProps.category ?? "Otros");
          return (
            <div
              className="flex min-w-0 max-w-full items-center gap-1 overflow-hidden px-1 py-0.5 text-[11px] font-semibold sm:text-xs"
              title={`${category} · ${info.timeText} ${info.event.title}`}
            >
              {info.timeText && (
                <span className="shrink-0">{info.timeText}</span>
              )}
              <Icon
                name={eventIcon(category, info.event.title)}
                width="13"
                height="13"
                className="shrink-0"
              />
              <span className="min-w-0 truncate">{info.event.title}</span>
            </div>
          );
        }}
      />
    </div>
  );
}
