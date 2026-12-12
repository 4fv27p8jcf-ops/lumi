import { SLOTS } from "../lib/rules.js";
import { DayNodeIcon } from "./Icons.jsx";

export function DayBar({ selected = [], onToggle }) {
  return (
    <div className="day-bar" role="group" aria-label="Time of day">
      {SLOTS.map((slot) => {
        const active = selected.includes(slot.key);
        return (
          <button
            key={slot.key}
            type="button"
            className={`day-node ${active ? "on" : ""}`}
            onClick={() => onToggle(slot.key)}
            aria-pressed={active}
          >
            <span className="day-circle">
              <DayNodeIcon slotKey={slot.key} size={18} />
            </span>
            <span>{slot.short}</span>
          </button>
        );
      })}
    </div>
  );
}
