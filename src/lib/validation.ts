import type { FlightInput } from "./flights";

type Result = { ok: true; data: FlightInput } | { ok: false; error: string };

function text(formData: FormData, key: string): string {
  const v = formData.get(key);
  return typeof v === "string" ? v.trim() : "";
}

function positiveInt(value: string): number | null {
  if (!/^\d+$/.test(value)) return null;
  const n = Number(value);
  return Number.isSafeInteger(n) && n > 0 ? n : null;
}

function isRealDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const d = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === value;
}

// Checks the form fields before they get anywhere near the database.
// (The database constraints are the second line of defense.)
export function parseFlightForm(formData: FormData): Result {
  const flight_date = text(formData, "flight_date");
  if (!isRealDate(flight_date)) return { ok: false, error: "Enter a valid flight date." };

  const role_code = text(formData, "role_code");
  if (!role_code) return { ok: false, error: "Pick a role." };

  const airlineRaw = text(formData, "airline_id");
  let airline_id: number | null = null;
  if (airlineRaw) {
    airline_id = positiveInt(airlineRaw);
    if (airline_id === null) return { ok: false, error: "Pick a valid airline." };
  }

  const aircraft_type_id = positiveInt(text(formData, "aircraft_type_id"));
  if (aircraft_type_id === null) return { ok: false, error: "Pick an aircraft type." };

  const origin_airport_id = positiveInt(text(formData, "origin_airport_id"));
  const dest_airport_id = positiveInt(text(formData, "dest_airport_id"));
  if (origin_airport_id === null) return { ok: false, error: "Pick an origin airport." };
  if (dest_airport_id === null) return { ok: false, error: "Pick a destination airport." };

  const durationRaw = text(formData, "duration_minutes");
  let duration_minutes: number | null = null;
  if (durationRaw) {
    duration_minutes = positiveInt(durationRaw);
    if (duration_minutes === null || duration_minutes > 3000) {
      return { ok: false, error: "Duration must be a whole number of minutes between 1 and 3000." };
    }
  }

  const flight_number = text(formData, "flight_number").toUpperCase() || null;
  if (flight_number && !/^[A-Z0-9]{1,8}$/.test(flight_number)) {
    return { ok: false, error: "Flight number can only use letters and digits (max 8)." };
  }

  const registration = text(formData, "registration").toUpperCase() || null;
  if (registration && !/^[A-Z0-9-]{1,10}$/.test(registration)) {
    return { ok: false, error: "Registration can only use letters, digits and dashes (max 10)." };
  }

  const notes = text(formData, "notes") || null;
  if (notes && notes.length > 500) {
    return { ok: false, error: "Notes can be at most 500 characters." };
  }

  return {
    ok: true,
    data: {
      flight_date, role_code, airline_id, flight_number, aircraft_type_id,
      registration, origin_airport_id, dest_airport_id, duration_minutes, notes,
    },
  };
}
