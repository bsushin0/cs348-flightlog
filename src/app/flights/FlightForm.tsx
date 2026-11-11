"use client";

import Link from "next/link";
import { useActionState } from "react";
import type { FormState } from "./actions";
import { ROLES, type AircraftType, type Airline, type Airport, type FlightRow } from "@/lib/types";
import { roleLabel } from "@/lib/format";
import { input, label, primaryBtn, secondaryBtn } from "@/components/ui";

type Props = {
  action: (prev: FormState, form: FormData) => Promise<FormState>;
  airlines: Airline[];
  airports: Airport[];
  aircraftTypes: AircraftType[];
  flight?: FlightRow;
  submitLabel: string;
};

export default function FlightForm({ action, airlines, airports, aircraftTypes, flight, submitLabel }: Props) {
  const [state, formAction, pending] = useActionState(action, { error: null });

  return (
    <form action={formAction} className="grid gap-5 sm:grid-cols-2">
      <div>
        <label className={label} htmlFor="flight_date">Date</label>
        <input id="flight_date" name="flight_date" type="date" required defaultValue={flight?.flight_date} className={input} />
      </div>

      <div>
        <label className={label} htmlFor="role">Role</label>
        <select id="role" name="role" required defaultValue={flight?.role ?? "passenger"} className={input}>
          {ROLES.map((r) => (
            <option key={r} value={r}>{roleLabel(r)}</option>
          ))}
        </select>
      </div>

      <div>
        <label className={label} htmlFor="airline_id">Airline</label>
        <select id="airline_id" name="airline_id" defaultValue={flight?.airline_id ?? ""} className={input}>
          <option value="">None (private / GA)</option>
          {airlines.map((a) => (
            <option key={a.airline_id} value={a.airline_id}>
              {a.name}{a.iata_code ? ` (${a.iata_code})` : ""}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className={label} htmlFor="flight_number">Flight number</label>
        <input id="flight_number" name="flight_number" maxLength={10} placeholder="UA1423" defaultValue={flight?.flight_number ?? ""} className={input} />
      </div>

      <div>
        <label className={label} htmlFor="origin_airport_id">From</label>
        <select id="origin_airport_id" name="origin_airport_id" required defaultValue={flight?.origin_airport_id ?? ""} className={input}>
          <option value="" disabled>Select airport</option>
          {airports.map((a) => (
            <option key={a.airport_id} value={a.airport_id}>{a.iata_code} · {a.city}</option>
          ))}
        </select>
      </div>

      <div>
        <label className={label} htmlFor="destination_airport_id">To</label>
        <select id="destination_airport_id" name="destination_airport_id" required defaultValue={flight?.destination_airport_id ?? ""} className={input}>
          <option value="" disabled>Select airport</option>
          {airports.map((a) => (
            <option key={a.airport_id} value={a.airport_id}>{a.iata_code} · {a.city}</option>
          ))}
        </select>
      </div>

      <div>
        <label className={label} htmlFor="aircraft_type_id">Aircraft type</label>
        <select id="aircraft_type_id" name="aircraft_type_id" required defaultValue={flight?.aircraft_type_id ?? ""} className={input}>
          <option value="" disabled>Select aircraft</option>
          {aircraftTypes.map((t) => (
            <option key={t.aircraft_type_id} value={t.aircraft_type_id}>
              {t.manufacturer} {t.model} ({t.category})
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className={label} htmlFor="tail_number">Tail number</label>
        <input id="tail_number" name="tail_number" maxLength={10} placeholder="N4210P" defaultValue={flight?.tail_number ?? ""} className={input} />
      </div>

      <div>
        <label className={label} htmlFor="duration_minutes">Duration (minutes)</label>
        <input id="duration_minutes" name="duration_minutes" type="number" min={1} max={1440} placeholder="Blank is OK for spotted" defaultValue={flight?.duration_minutes ?? ""} className={input} />
      </div>

      <div className="sm:col-span-2">
        <label className={label} htmlFor="notes">Notes</label>
        <textarea id="notes" name="notes" rows={3} maxLength={500} defaultValue={flight?.notes ?? ""} className={input} />
      </div>

      {state.error && (
        <p role="alert" className="text-sm text-red-600 sm:col-span-2">{state.error}</p>
      )}

      <div className="flex gap-3 sm:col-span-2">
        <button type="submit" disabled={pending} className={primaryBtn}>
          {pending ? "Saving…" : submitLabel}
        </button>
        <Link href="/flights" className={secondaryBtn}>Cancel</Link>
      </div>
    </form>
  );
}
