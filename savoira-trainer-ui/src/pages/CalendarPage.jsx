import { useEffect, useMemo, useState } from "react";
import PortalLayout from "../layouts/PortalLayout";
import {
  getAvailability,
  updateAvailability,
} from "../api/availability";
import "../styles/calendar.css";
export default function CalendarPage() {
  const today = new Date();
  const todayString =
    `${today.getFullYear()}-${String(
      today.getMonth() + 1
    ).padStart(2, "0")}-${String(
      today.getDate()
    ).padStart(2, "0")}`;
  const [currentMonth, setCurrentMonth] =
    useState(today.getMonth());

  const [currentYear, setCurrentYear] =
    useState(today.getFullYear());

  const [availability, setAvailability] =
    useState([]);

  const [loading, setLoading] =
    useState(true);

  const [selectedDay, setSelectedDay] =
    useState(null);

  const [status, setStatus] =
    useState("open");

  const [note, setNote] =
    useState("");

  const monthString = useMemo(() => {
    return `${currentYear}-${String(
      currentMonth + 1
    ).padStart(2, "0")}`;
  }, [currentMonth, currentYear]);

  useEffect(() => {
    async function loadAvailability() {
      try {
        setLoading(true);

        const data =
          await getAvailability(monthString);

        setAvailability(data);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    }

    loadAvailability();
  }, [monthString]);

  const availabilityMap = useMemo(() => {
    const map = new Map();

    availability.forEach((item) => {
      map.set(item.date, item);
    });

    return map;
  }, [availability]);

  const calendarDays = useMemo(() => {
    const firstDay = new Date(
      currentYear,
      currentMonth,
      1
    );

    const lastDay = new Date(
      currentYear,
      currentMonth + 1,
      0
    );

    const startDay =
      firstDay.getDay();

    const days = [];

    for (
      let i = 0;
      i < startDay;
      i++
    ) {
      days.push({
        empty: true,
      });
    }

    for (
      let day = 1;
      day <= lastDay.getDate();
      day++
    ) {
      const dateString =
        `${currentYear}-${String(
          currentMonth + 1
        ).padStart(2, "0")}-${String(
          day
        ).padStart(2, "0")}`;

      const record =
        availabilityMap.get(
          dateString
        );

      days.push({
        date: dateString,
        day,

        status:
          record?.status ||
          "open",

        note:
          record?.note || "",

        isToday:
          dateString ===
          todayString,
      });
    }

    return days;
  }, [
    availabilityMap,
    currentMonth,
    currentYear,
    todayString,
  ]);

  async function handleSave() {
    try {
      await updateAvailability(
        selectedDay,
        status,
        note
      );

      setAvailability((prev) => {
        const exists =
          prev.find(
            (item) =>
              item.date ===
              selectedDay
          );

        if (exists) {
          return prev.map(
            (item) =>
              item.date ===
                selectedDay
                ? {
                  ...item,
                  status,
                  note,
                }
                : item
          );
        }

        return [
          ...prev,
          {
            date:
              selectedDay,
            status,
            note,
          },
        ];
      });

      setSelectedDay(null);
    } catch (error) {
      console.error(error);

      alert(
        "Failed to save availability"
      );
    }
  }

  const selectedAvailability =
    selectedDay
      ? availability.find(
        (item) =>
          item.date ===
          selectedDay
      )
      : null;

  useEffect(() => {
    if (
      selectedAvailability
    ) {
      setStatus(
        selectedAvailability.status
      );

      setNote(
        selectedAvailability.note ||
        ""
      );
    }
  }, [selectedAvailability]);

  function previousMonth() {
    if (
      currentMonth === 0
    ) {
      setCurrentMonth(11);
      setCurrentYear(
        (y) => y - 1
      );
    } else {
      setCurrentMonth(
        (m) => m - 1
      );
    }
  }

  function nextMonth() {
    if (
      currentMonth === 11
    ) {
      setCurrentMonth(0);
      setCurrentYear(
        (y) => y + 1
      );
    } else {
      setCurrentMonth(
        (m) => m + 1
      );
    }
  }

  return (
    <PortalLayout>
      <section className="section">
        <div className="page-header">
          <h1 className="page-header__title">
            Calendar
          </h1>

          <div className="calendar-header-controls">
            <button
              className="btn btn-secondary"
              onClick={
                previousMonth
              }
            >
              ‹
            </button>

            <div className="text-card-h3">
              {new Date(
                currentYear,
                currentMonth
              ).toLocaleString(
                "en-US",
                {
                  month: "long",
                  year: "numeric",
                }
              )}
            </div>

            <button
              className="btn btn-secondary"
              onClick={
                nextMonth
              }
            >
              ›
            </button>
          </div>

          <div className="calendar-legend">
            <div className="calendar-legend-item">
              <span className="calendar-legend-dot calendar-legend-dot--open" />
              Open
            </div>

            <div className="calendar-legend-item">
              <span className="calendar-legend-dot calendar-legend-dot--booked" />
              Booked
            </div>

            <div className="calendar-legend-item">
              <span className="calendar-legend-dot calendar-legend-dot--tentative" />
              Tentative
            </div>
          </div>
        </div>

        {loading ? (
          <p>
            Loading...
          </p>
        ) : (
          <div className="calendar-card">
            <div className="calendar-weekdays">
              {[
                "SUN",
                "MON",
                "TUE",
                "WED",
                "THU",
                "FRI",
                "SAT",
              ].map(
                (day) => (
                  <div
                    key={day}
                    className="calendar-weekday"
                  >
                    {day}
                  </div>
                )
              )}
            </div>

            <div className="calendar-grid">
              {calendarDays.map(
                (
                  day,
                  index
                ) => {
                  if (
                    day.empty
                  ) {
                    return (
                      <div
                        key={
                          index
                        }
                        className="calendar-day calendar-day--empty"
                      />
                    );
                  }

                  return (
                    <button
                      key={
                        day.date
                      }
                      className={`calendar-day calendar-day--${day.status}
${day.isToday
                          ? "calendar-day--today"
                          : ""
                        }
${selectedDay === day.date
                          ? "calendar-day--selected"
                          : ""
                        }`}
                      onClick={() =>
                        setSelectedDay(
                          day.date
                        )
                      }
                    >
                      <div className="calendar-day-number">
                        {
                          day.day
                        }
                      </div>

                      {day.note && (
                        <div className="calendar-day-label">
                          {
                            day.note
                          }
                        </div>
                      )}
                    </button>
                  );
                }
              )}
            </div>
          </div>
        )}

        {selectedDay && (
          <div
            className="calendar-modal-overlay"
            onClick={() =>
              setSelectedDay(
                null
              )
            }
          >
            <div
              className="calendar-modal"
              onClick={(
                e
              ) =>
                e.stopPropagation()
              }
            >
              <h3>
                Selected Day
              </h3>

              <div className="field">
                <label>
                  Date
                </label>

                <div className="text-card-body">
                  {new Date(
                    `${selectedDay}T00:00:00`
                  ).toLocaleDateString(
                    "en-IN",
                    {
                      weekday: "long",
                      day: "numeric",
                      month: "long",
                      year: "numeric",
                    }
                  )}
                </div>
              </div>

              <div className="field">
                <label>
                  Status
                </label>

                <select
                  className="select"
                  value={
                    status
                  }
                  onChange={(
                    e
                  ) =>
                    setStatus(
                      e.target
                        .value
                    )
                  }
                >
                  <option value="open">
                    Open
                  </option>

                  <option value="booked">
                    Booked
                  </option>

                  <option value="tentative">
                    Tentative
                  </option>
                </select>
              </div>

              <div className="field">
                <label>
                  Notes
                </label>

                <textarea
                  className="textarea"
                  value={note}
                  onChange={(
                    e
                  ) =>
                    setNote(
                      e.target
                        .value
                    )
                  }
                />
              </div>

              <button
                className="btn btn-primary"
                onClick={
                  handleSave
                }
              >
                Save Changes
              </button>
            </div>
          </div>
        )}
      </section>
    </PortalLayout>
  );
}