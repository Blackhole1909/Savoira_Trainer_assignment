import { useEffect, useId, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { searchTopics } from "../data/searchTopics";
import "../styles/home.css";

export default function Home() {
  const navigate = useNavigate();
  const listboxId = useId();

  const [query, setQuery] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);

  const inputRef = useRef(null);
  const wrapperRef = useRef(null);

  const results = useMemo(() => searchTopics(query), [query]);

  useEffect(() => {
    function handleClickOutside(event) {
      if (
        wrapperRef.current &&
        !wrapperRef.current.contains(event.target)
      ) {
        setIsOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () =>
      document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  function goToSearch(topic) {
    const next = (topic ?? query).trim();
    if (!next) return;

    setQuery(next);
    setIsOpen(false);
    setActiveIndex(-1);
  }

  function handleChange(event) {
    setQuery(event.target.value);
    setIsOpen(true);
    setActiveIndex(-1);
  }

  function handleKeyDown(event) {
    if (!isOpen || results.length === 0) {
      if (event.key === "Enter") goToSearch();
      return;
    }

    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActiveIndex((i) => (i + 1) % results.length);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveIndex((i) => (i <= 0 ? results.length - 1 : i - 1));
    } else if (event.key === "Enter") {
      event.preventDefault();
      const chosen = activeIndex >= 0 ? results[activeIndex] : query;
      goToSearch(chosen);
    } else if (event.key === "Escape") {
      setIsOpen(false);
    }
  }

  return (
    <div className="home-page">
      <div className="home-glow" aria-hidden="true" />

      <header className="home-topbar">
        <span className="home-logo">SAVOIRA</span>
        <button
          type="button"
          className="home-signin-btn"
          onClick={() => navigate("/login")}
        >
          Trainer Sign In
        </button>
      </header>

      <main className="home-hero">
        <p className="home-eyebrow">Enterprise L&amp;D Governance Platform</p>

        <h1 className="home-h1">
          Find the right training need.
          <br />
          Apply with confidence.
        </h1>

        <p className="home-hero-body">
          Savoira connects independent trainers with verified training
          needs from enterprise L&amp;D teams and vendors — search by
          topic to see what&rsquo;s out there.
        </p>

        <div className="home-search" ref={wrapperRef}>
          <div className="home-search-bar">
            <svg
              className="home-search-icon"
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              aria-hidden="true"
            >
              <circle cx="11" cy="11" r="7" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>

            <input
              ref={inputRef}
              type="text"
              role="combobox"
              aria-expanded={isOpen && results.length > 0}
              aria-controls={listboxId}
              aria-autocomplete="list"
              className="home-search-input"
              placeholder="Search training topics — e.g. Agile, Leadership, DEI"
              value={query}
              onChange={handleChange}
              onFocus={() => setIsOpen(true)}
              onKeyDown={handleKeyDown}
            />

            <button
              type="button"
              className="home-search-btn"
              onClick={() => goToSearch()}
            >
              Search
            </button>
          </div>

          {isOpen && results.length > 0 && (
            <ul
              id={listboxId}
              role="listbox"
              className="home-search-suggestions"
            >
              {results.map((topic, index) => (
                <li
                  key={topic}
                  role="option"
                  aria-selected={index === activeIndex}
                  className={
                    "home-suggestion" +
                    (index === activeIndex
                      ? " home-suggestion--active"
                      : "")
                  }
                  onMouseDown={() => goToSearch(topic)}
                  onMouseEnter={() => setActiveIndex(index)}
                >
                  {topic}
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="home-chip-row">
          <span className="home-chip-label">Popular:</span>
          {["Leadership Development", "Agile & Scrum Fundamentals", "Communication Skills"].map(
            (topic) => (
              <button
                key={topic}
                type="button"
                className="home-chip"
                onClick={() => {
                  setQuery(topic);
                  goToSearch(topic);
                }}
              >
                {topic}
              </button>
            )
          )}
        </div>
      </main>
    </div>
  );
}
