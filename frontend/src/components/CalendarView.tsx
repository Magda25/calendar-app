import { useState } from "react";
import { Calendar, dateFnsLocalizer, Views, View } from "react-big-calendar";
import { format, parse, startOfWeek, getDay } from "date-fns";
import { enUS } from "date-fns/locale";
import "react-big-calendar/lib/css/react-big-calendar.css";
import { Event } from "../types/Event";
import { toCalendarEvent, fromCalendarEvent } from "../utils/date";

type Props = {
  events: Event[];
  onSelectEvent: (event: Event) => void;
};

const locales = { "en-US": enUS };

const localizer = dateFnsLocalizer({
  format,
  parse,
  startOfWeek: () => startOfWeek(new Date(), { weekStartsOn: 1 }),
  getDay,
  locales,
});

const CalendarView = ({ events, onSelectEvent }: Props) => {
  const [date, setDate] = useState(new Date());
  const [view, setView] = useState<View>(Views.MONTH);

  const mappedEvents = events.map(toCalendarEvent);

  return (
    <Calendar
      localizer={localizer}
      events={mappedEvents}
      startAccessor="startTime"
      endAccessor="endTime"
      style={{ height: 600 }}
      onSelectEvent={(ev) => onSelectEvent(fromCalendarEvent(ev))}
      views={[Views.MONTH, Views.WEEK, Views.DAY]} 
      view={view}
      onView={(newView) => setView(newView)} 
      date={date}
      onNavigate={(newDate) => setDate(newDate)}
      toolbar
      popup
    />
  );
};

export default CalendarView;
