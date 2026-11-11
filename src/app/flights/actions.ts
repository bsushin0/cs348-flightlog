"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import {
  ROLES,
  deleteFlight,
  insertFlight,
  updateFlight,
  type FlightInput,
  type Role,
} from "@/lib/flights";

export type FormState = { error: string | null };

function text(form: FormData, key: string) {
  const v = form.get(key);
  return typeof v === "string" ? v.trim() : "";
}

function optionalText(form: FormData, key: string, max: number) {
  const v = text(form, key);
  return v === "" ? null : v.slice(0, max);
}

function id(form: FormData, key: string) {
  const v = text(form, key);
  return /^\d+$/.test(v) ? Number(v) : null;
}

// Validates the form and turns it into a FlightInput, or returns an error message.
function parse(form: FormData): FlightInput | string {
  const flight_date = text(form, "flight_date");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(flight_date)) return "Pick a flight date.";

  const role = text(form, "role");
  if (!(ROLES as readonly string[]).includes(role)) return "Pick a role.";

  const aircraft_type_id = id(form, "aircraft_type_id");
  if (aircraft_type_id === null) return "Pick an aircraft type.";

  const origin_airport_id = id(form, "origin_airport_id");
  const destination_airport_id = id(form, "destination_airport_id");
  if (origin_airport_id === null || destination_airport_id === null)
    return "Pick both an origin and a destination airport.";

  const durationText = text(form, "duration_minutes");
  let duration_minutes: number | null = null;
  if (durationText !== "") {
    duration_minutes = Number(durationText);
    if (!Number.isInteger(duration_minutes) || duration_minutes < 1 || duration_minutes > 1440)
      return "Duration has to be a whole number of minutes between 1 and 1440.";
  } else if (role !== "spotted") {
    return "Add a duration. It can only be left blank for spotted flights.";
  }

  return {
    flight_date,
    role: role as Role,
    flight_number: optionalText(form, "flight_number", 10)?.toUpperCase() ?? null,
    airline_id: id(form, "airline_id"),
    aircraft_type_id,
    origin_airport_id,
    destination_airport_id,
    duration_minutes,
    tail_number: optionalText(form, "tail_number", 10)?.toUpperCase() ?? null,
    notes: optionalText(form, "notes", 500),
  };
}

function dbError(e: unknown) {
  // 23503 = foreign key violation, 23514 = check violation
  const code = (e as { code?: string }).code;
  if (code === "23503") return "One of the selected options no longer exists. Reload and try again.";
  if (code === "23514") return "Some values are out of range.";
  console.error(e);
  return "Couldn't save the flight. Check the database connection.";
}

export async function createFlightAction(_prev: FormState, form: FormData): Promise<FormState> {
  const parsed = parse(form);
  if (typeof parsed === "string") return { error: parsed };
  try {
    await insertFlight(parsed);
  } catch (e) {
    return { error: dbError(e) };
  }
  revalidatePath("/flights");
  redirect("/flights?saved=added");
}

export async function updateFlightAction(
  flightId: number,
  _prev: FormState,
  form: FormData,
): Promise<FormState> {
  const parsed = parse(form);
  if (typeof parsed === "string") return { error: parsed };
  let found: boolean;
  try {
    found = await updateFlight(flightId, parsed);
  } catch (e) {
    return { error: dbError(e) };
  }
  if (!found) return { error: "That flight was deleted." };
  revalidatePath("/flights");
  redirect("/flights?saved=updated");
}

export async function deleteFlightAction(flightId: number) {
  await deleteFlight(flightId);
  revalidatePath("/flights");
  redirect("/flights?saved=deleted");
}
