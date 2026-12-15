"use client";
import { useEffect, useState } from "react";
import { Globe2 } from "lucide-react";

const clock = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Africa/Lagos",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
});

export function LocalTime() {
  const [time, setTime] = useState("");
  useEffect(() => {
    const refresh = () => setTime(clock.format(new Date()));
    const initial = requestAnimationFrame(refresh);
    const timer = setInterval(refresh, 1000);
    return () => {
      cancelAnimationFrame(initial);
      clearInterval(timer);
    };
  }, []);
  return (
    <span className="enugu">
      <Globe2 size={17} aria-hidden />
      Enugu, NG <i />
      <time>{time || "UTC+1"}</time>
    </span>
  );
}
