import { CalendarTransfer } from "../components/calendar/CalendarTransfer";
import { useApp } from "../app/AppProvider";
import { SocialCalendar } from "../components/calendar/SocialCalendar";
import { PageHeading } from "../components/ui/PageHeading";
import { surface } from "../components/ui/styles";
export function CalendarPage() {
  const { events, openEvent, openCreate } = useApp();
  const mine = events.filter((e) => e.owned || e.attending);
  return (
    <>
      <PageHeading
        title="Calendario"
        description="Organiza tus planes por mes, semana o día. Pulsa un día para crear un evento."
        onCreate={() => openCreate()}
      />
      <section className={`${surface} overflow-hidden`}>
        <SocialCalendar
          events={mine}
          onEventClick={openEvent}
          onDateClick={openCreate}
        />
      </section>
      <CalendarTransfer />
      <p className="text-xs text-slate-500 dark:text-slate-400">
        Los eventos se sincronizan con PostgreSQL. Un solapamiento no impide
        crear otro plan.
      </p>
    </>
  );
}
