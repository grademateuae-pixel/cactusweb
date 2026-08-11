"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

const DURATION = 30 * 24 * 60 * 60 * 1000;
const TARGET_KEY = "thirty-day-countdown-target";
const THEME_KEY = "thirty-day-countdown-theme";

function splitTime(milliseconds) {
  const remaining = Math.max(0, milliseconds);
  return {
    days: Math.floor(remaining / 86_400_000),
    hours: Math.floor((remaining / 3_600_000) % 24),
    minutes: Math.floor((remaining / 60_000) % 60),
    seconds: Math.floor((remaining / 1_000) % 60),
  };
}

function twoDigits(value) {
  return String(value).padStart(2, "0");
}

function formatDate(timestamp) {
  if (!timestamp) return "—";

  return new Intl.DateTimeFormat("en", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  })
    .format(timestamp)
    .toUpperCase();
}

function ArrowIcon() {
  return (
    <svg viewBox="0 0 20 20" aria-hidden="true">
      <path d="M4 10h12M11.5 5.5 16 10l-4.5 4.5" />
    </svg>
  );
}

function ResetIcon() {
  return (
    <svg viewBox="0 0 20 20" aria-hidden="true">
      <path d="M16.4 7.3A7 7 0 1 0 17 12M16.4 7.3V3.8m0 3.5h-3.5" />
    </svg>
  );
}

export default function Home() {
  const [target, setTarget] = useState(null);
  const [now, setNow] = useState(null);
  const [theme, setTheme] = useState("dark");

  useEffect(() => {
    const currentTime = Date.now();
    const savedTarget = Number(window.localStorage.getItem(TARGET_KEY));
    const initialTarget =
      Number.isFinite(savedTarget) && savedTarget > 0
        ? savedTarget
        : currentTime + DURATION;
    const savedTheme = window.localStorage.getItem(THEME_KEY);

    if (!savedTarget) {
      window.localStorage.setItem(TARGET_KEY, String(initialTarget));
    }

    setTarget(initialTarget);
    setNow(currentTime);
    setTheme(savedTheme === "light" ? "light" : "dark");

    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  const remaining = target && now ? Math.max(0, target - now) : DURATION;
  const time = useMemo(() => splitTime(remaining), [remaining]);
  const progress = Math.min(100, Math.max(0, ((DURATION - remaining) / DURATION) * 100));
  const complete = target !== null && remaining === 0;
  const startDate = target ? target - DURATION : null;

  const restart = useCallback(() => {
    const nextTarget = Date.now() + DURATION;
    window.localStorage.setItem(TARGET_KEY, String(nextTarget));
    setTarget(nextTarget);
    setNow(Date.now());
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme((current) => {
      const next = current === "dark" ? "light" : "dark";
      window.localStorage.setItem(THEME_KEY, next);
      return next;
    });
  }, []);

  const units = [
    ["days", time.days],
    ["hours", time.hours],
    ["minutes", time.minutes],
    ["seconds", time.seconds],
  ];

  return (
    <main className="site-shell" data-theme={theme}>
      <header className="topbar">
        <a className="brand" href="#countdown" aria-label="Thirty day countdown home">
          <span className="brand-mark">30</span>
          <span>
            Thirty days
            <small>Personal countdown</small>
          </span>
        </a>

        <div className="topbar-center" aria-hidden="true">
          <span />
          The time is now
          <span />
        </div>

        <button className="theme-toggle" type="button" onClick={toggleTheme} aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}>
          <span className="theme-dot" />
          {theme === "dark" ? "Light" : "Dark"}
        </button>
      </header>

      <section className="hero" id="countdown">
        <div className="hero-copy">
          <p className="eyebrow"><span>01</span> Thirty-day reset</p>
          <h1>
            Make the days
            <span className="outline-word">count.</span>
          </h1>
          <p className="intro">
            Thirty days. One intention. A quiet place to watch the distance between where you are and where you want to be disappear.
          </p>
        </div>

        <div className="hero-art" aria-hidden="true">
          <div className="orbit orbit-one" />
          <div className="orbit orbit-two" />
          <picture>
            <source media="(prefers-reduced-motion: reduce)" srcSet={theme === "dark" ? "/cactus-dark.svg" : "/cactus-light.svg"} />
            <img src={theme === "dark" ? "/cactus-dark.svg" : "/cactus-light.svg"} alt="" />
          </picture>
          <span className="art-caption">Resilience / patience / growth</span>
        </div>
      </section>

      <section className="countdown-panel" aria-label="Countdown timer">
        <div className="panel-heading">
          <div>
            <p className="eyebrow"><span>02</span> Time remaining</p>
            <h2>{complete ? "The moment is here." : "Keep going."}</h2>
          </div>
          <button className="reset-button" type="button" onClick={restart}>
            <ResetIcon />
            Restart 30 days
          </button>
        </div>

        <div className="timer" aria-live="polite" aria-atomic="true">
          {units.map(([label, value], index) => (
            <div className="time-unit" key={label}>
              <div className="number-row">
                <span className="unit-index">0{index + 1}</span>
                <strong key={`${label}-${value}`}>{twoDigits(value)}</strong>
              </div>
              <span className="unit-label">{label}</span>
            </div>
          ))}
        </div>

        <div className="progress-wrap">
          <div className="progress-meta">
            <span>Day {Math.min(30, Math.floor((DURATION - remaining) / 86_400_000) + 1)} of 30</span>
            <span>{progress.toFixed(1)}% complete</span>
          </div>
          <div className="progress-track" role="progressbar" aria-label="Thirty day progress" aria-valuemin="0" aria-valuemax="100" aria-valuenow={Math.round(progress)}>
            <span style={{ width: `${progress}%` }} />
          </div>
          <div className="date-row">
            <span>{formatDate(startDate)} <small>Started</small></span>
            <span>{formatDate(target)} <small>Finish line</small></span>
          </div>
        </div>
      </section>

      <footer>
        <p>Do something today that your future self will thank you for.</p>
        <a href="#countdown">Back to time <ArrowIcon /></a>
      </footer>
    </main>
  );
}
