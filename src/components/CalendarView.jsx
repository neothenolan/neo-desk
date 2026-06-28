import { useMemo, useState } from "react";
import { getMonthDays, readableDate, toLocalIsoDate } from "../utils/date.js";

function CalendarView({ entries, onOpenEntry }) {
  const [monthDate, setMonthDate] = useState(() => new Date());
  const [selectedDate, setSelectedDate] = useState(() => toLocalIsoDate());

  const monthEntries = useMemo(() => {
    return entries.reduce((map, entry) => {
      map[entry.createdDate] = (map[entry.createdDate] || 0) + 1;
      return map;
    }, {});
  }, [entries]);

  const selectedEntries = entries.filter((entry) => entry.createdDate === selectedDate);
  const year = monthDate.getFullYear();
  const month = monthDate.getMonth();
  const days = getMonthDays(year, month);

  const changeMonth = (amount) => {
    setMonthDate(new Date(year, month + amount, 1));
  };

  return (
    <section className="calendar-layout">
      <div className="calendar-card">
        <div className="calendar-top">
          <button type="button" onClick={() => changeMonth(-1)}>Prev</button>
          <h2>{monthDate.toLocaleDateString([], { month: "long", year: "numeric" })}</h2>
          <button type="button" onClick={() => changeMonth(1)}>Next</button>
        </div>

        <div className="calendar-weekdays">
          {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
            <span key={day}>{day}</span>
          ))}
        </div>

        <div className="calendar-grid">
          {days.map((day, index) =>
            day ? (
              <button
                key={day.iso}
                type="button"
                className={`${selectedDate === day.iso ? "selected" : ""} ${monthEntries[day.iso] ? "has-entry" : ""}`}
                onClick={() => setSelectedDate(day.iso)}
              >
                <span>{day.day}</span>
                {monthEntries[day.iso] && <small>{monthEntries[day.iso]}</small>}
              </button>
            ) : (
              <span className="calendar-blank" key={`blank-${index}`} />
            )
          )}
        </div>
      </div>

      <div className="date-entries">
        <h2>{readableDate(selectedDate)}</h2>
        {!selectedEntries.length && <p className="muted">No entries saved on this date.</p>}

        {selectedEntries.map((entry) => (
          <button key={entry.id} type="button" className="search-result" onClick={() => onOpenEntry(entry)}>
            <strong>{entry.title}</strong>
            <span>{entry.section}{entry.subject ? ` • ${entry.subject}` : ""}</span>
            <small>{entry.createdTime}</small>
          </button>
        ))}
      </div>
    </section>
  );
}

export default CalendarView;
