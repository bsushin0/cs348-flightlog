"use client";

import Link from "next/link";
import { useActionState } from "react";
import type { FormState } from "./actions";
import type { AircraftType, Airline, Airport, Role } from "@/lib/lookups";
import type { FlightRow } from "@/lib/flights";

type Props = {
  action: (prev: FormState, formData: FormData) => Promise<FormState>;
  roles: Role[];
  airlines: Airline[];
  airports: Airport[];
  aircraftTypes: AircraftType[];
  initial?: FlightRow;
  submitLabel: string;
};

const input =
  "w-full rounded-lg border border-black/[.15] bg-white px-3 py-2 text-sm dark:border-white/[.2] dark:bg-zinc-900";
const label = "mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400";

export default function FlightForm({
  action, roles, airlines, airports, aircraftTypes, initial, submitLabel,
}: Props) {
  const [state, formAction, pending] = useActionState(action, {} as FormState);

  return (
    <form action={formAction} className="grid gap-4 sm:grid-cols-2">
      {state.error && (
        <p className="rounded-lg border border-red-300 bg-red-50 px-3 py-2 text-sm text-red-800 sm:col-span-2 dark:border-red-900 dark:bg-red-950 dark:text-red-200">
          {state.error}
        </p>
      )}

      <div>
        <label className={label} htmlFor="flight_date">Date</label>
        <input id="flight_date" name="flight_date" type="date" required
          defaultValue={initial?.flight_date} className={input} />
      </div>

      <div>
        <label className={label} htmlFor="role_code">Role</label>
        <select id="role_code" name="role_code" required
          defaultValue={initial?.role_code ?? ""} className={input}>
          <option value="" disabled>Select a role</option>
          {roles.map((r) => (
            <option key={r.role_code} value={r.role_code}>{r.label}</option>
          ))}
        </select>
      </div>

      <div>
        <label className={label} htmlFor="origin_airport_id">From</label>
        <select id="origin_airport_id" name="origin_airport_id" required
          defaultValue={initial?.origin_airport_id ?? ""} className={input}>
          <option value="" disabled>Select origin</option>
          {airports.map((a) => (
            <option key={a.airport_id} value={a.airport_id}>
              {a.iata_code} — {a.name} ({a.city})
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className={label} htmlFor="dest_airport_id">To</label>
        <select id="dest_airport_id" name="dest_airport_id" required
          defaultValue={initial?.dest_airport_id ?? ""} className={input}>
          <option value="" disabled>Select destination</option>
          {airports.map((a) => (
            <option key={a.airport_id} value={a.airport_id}>
              {a.iata_code} — {a.name} ({a.city})
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className={label} htmlFor="aircraft_type_id">Aircraft type</label>
        <select id="aircraft_type_id" name="aircraft_type_id" required
          defaultValue={initial?.aircraft_type_id ?? ""} className={input}>
          <option value="" disabled>Select aircraft</option>
          {aircraftTypes.map((t) => (
            <option key={t.aircraft_type_id} value={t.aircraft_type_id}>
              {t.icao_code} — {t.manufacturer} {t.model}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className={label} htmlFor="airline_id">Airline (leave empty for general aviation)</label>
        <select id="airline_id" name="airline_id"
          defaultValue={initial?.airline_id ?? ""} className={input}>
          <option value="">None / private</option>
          {airlines.map((a) => (
            <option key={a.airline_id} value={a.airline_id}>
              {a.name} ({a.iata_code})
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className={label} htmlFor="flight_number">Flight number</label>
        <input id="flight_number" name="flight_number" maxLength={8}
          defaultValue={initial?.flight_number ?? ""} className={input} placeholder="UA1234" />
      </div>

      <div>
        <label className={label} htmlFor="registration">Registration / tail number</label>
        <input id="registration" name="registration" maxLength={10}
          defaultValue={initial?.registration ?? ""} className={input} placeholder="N172PU" />
      </div>

      <div>
        <label className={label} htmlFor="duration_minutes">Duration (minutes, blank if unknown)</label>
        <input id="duration_minutes" name="duration_minutes" type="number" min={1} max={3000}
          defaultValue={initial?.duration_minutes ?? ""} className={input} />
      </div>

      <div className="sm:col-span-2">
        <label className={label} htmlFor="notes">Notes</label>
        <textarea id="notes" name="notes" rows={3} maxLength={500}
          defaultValue={initial?.notes ?? ""} className={input} />
      </div>

      {!initial && (
        <fieldset className="rounded-lg border border-black/[.1] p-3 sm:col-span-2 dark:border-white/[.15]">
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" name="round_trip" />
            Also log the return flight (swaps From and To, same date, airline and aircraft)
          </label>
          <div className="mt-3 max-w-xs">
            <label className={label} htmlFor="return_flight_number">Return flight number (optional)</label>
            <input id="return_flight_number" name="return_flight_number" maxLength={8}
              className={input} placeholder="UA1235" />
          </div>
        </fieldset>
      )}

      <div className="flex gap-3 sm:col-span-2">
        <button type="submit" disabled={pending}
          className="rounded-lg bg-black px-4 py-2 text-sm font-medium text-white disabled:opacity-50 dark:bg-white dark:text-black">
          {pending ? "Saving…" : submitLabel}
        </button>
        <Link href="/flights"
          className="rounded-lg border border-black/[.15] px-4 py-2 text-sm dark:border-white/[.2]">
          Cancel
        </Link>
      </div>
    </form>
  );
}
