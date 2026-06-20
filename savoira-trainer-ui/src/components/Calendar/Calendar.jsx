import { useMemo } from "react";
import "./Calendar.css";

export default function Calendar() {
  const days = useMemo(() => {
    const today = new Date();

    const year = today.getFullYear();
    const month = today.getMonth();

    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);

    const startDay = firstDay.getDay();
    const totalDays = lastDay.getDate();

    const cells = [];

    for (let i = 0; i < startDay; i++) {
      cells.push(null);
    }

    for (let day = 1; day <= totalDays; day++) {
      cells.push({
        day,
        status: "open",
      });
    }

    return cells;
  }, []);

  return (
    <div className="calendar">

      <div className="calendar-header">
        <span>Sun</span>
        <span>Mon</span>
        <span>Tue</span>
        <span>Wed</span>
        <span>Thu</span>
        <span>Fri</span>
        <span>Sat</span>
      </div>

      <div className="calendar-grid">
        {days.map((item, idx) => (
          <div
            key={idx}
            className={`calendar-day ${
              item?.status || "empty"
            }`}
          >
            {item?.day}
          </div>
        ))}
      </div>

    </div>
  );
}