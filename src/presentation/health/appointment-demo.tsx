"use client";

import { useState } from "react";
import type { Locale } from "../../domain/locale";

const times = ["09:00", "10:30", "14:00"] as const;
type Time = (typeof times)[number];

const copy = {
  es: {
    title: "Agenda de ejemplo",
    hint: "Horarios ficticios para un día de muestra (hora de Ecuador).",
    choose: "Elige un horario",
    book: "Simular reserva",
    move: "Simular cambio de horario",
    cancel: "Cancelar cita simulada",
    empty: "Todavía no hay una reserva de ejemplo.",
    cancelled: "La cita simulada fue cancelada.",
    booked: "Cita de ejemplo confirmada a las",
    moved: "Cita de ejemplo reprogramada a las",
    pending:
      "En un flujo real, aquí se podría generar una confirmación para recepción. Esta demo no envía nada.",
  },
  en: {
    title: "Sample schedule",
    hint: "Fictional time slots for a sample day (Ecuador time).",
    choose: "Choose a time",
    book: "Simulate booking",
    move: "Simulate rescheduling",
    cancel: "Cancel simulated appointment",
    empty: "There is no sample booking yet.",
    cancelled: "The simulated appointment was cancelled.",
    booked: "Sample appointment confirmed for",
    moved: "Sample appointment rescheduled for",
    pending:
      "A live workflow could generate a confirmation for the front desk here. This demo sends nothing.",
  },
} as const;

export function AppointmentDemo({ locale }: { locale: Locale }) {
  const t = copy[locale];
  const [selected, select] = useState<Time | null>(null);
  const [appointment, setAppointment] = useState<Time | null>(null);
  const [status, setStatus] = useState<"empty" | "booked" | "moved" | "cancelled">("empty");

  return (
    <section className="section feature-panel" aria-labelledby="demo-schedule">
      <h2 id="demo-schedule">{t.title}</h2>
      <p>{t.hint}</p>
      <fieldset className="health-times">
        <legend>{t.choose}</legend>
        {times.map((time) => (
          <button
            key={time}
            type="button"
            className="action action-secondary"
            aria-pressed={time === selected}
            onClick={() => select(time)}
          >
            {time}
          </button>
        ))}
      </fieldset>
      <div className="hero-actions">
        <button
          className="action action-primary"
          type="button"
          disabled={!selected || selected === appointment}
          onClick={() => {
            if (!selected || selected === appointment) return;
            setStatus(appointment ? "moved" : "booked");
            setAppointment(selected);
          }}
        >
          {appointment ? t.move : t.book}
        </button>
        {appointment && (
          <button
            type="button"
            className="action action-secondary"
            onClick={() => {
              setAppointment(null);
              select(null);
              setStatus("cancelled");
            }}
          >
            {t.cancel}
          </button>
        )}
      </div>
      <p data-demo-status={status} role="status">
        {t[status]}
        {appointment ? ` ${appointment}.` : ""}
      </p>
      <p>{t.pending}</p>
    </section>
  );
}
