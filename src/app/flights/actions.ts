"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { deleteFlightRow, insertFlight, insertRoundTrip, updateFlightRow } from "@/lib/flights";
import { parseFlightForm } from "@/lib/validation";

export type FormState = { error?: string };

// Turn database errors into something a user can act on.
function friendlyDbError(err: unknown): string {
  const code = (err as { code?: string }).code;
  if (code === "23503") return "One of the selected role, airline, aircraft or airport values no longer exists. Reload the page and try again.";
  if (code === "23514") return "The database rejected those values (check that the duration is greater than zero).";
  console.error(err);
  return "Something went wrong saving the flight. Try again.";
}

function refreshPages() {
  revalidatePath("/flights");
  revalidatePath("/reports");
}

export async function createFlight(_prev: FormState, formData: FormData): Promise<FormState> {
  const parsed = parseFlightForm(formData);
  if (!parsed.ok) return { error: parsed.error };
  const roundTrip = formData.get("round_trip") === "on";
  try {
    if (roundTrip) {
      const ret = formData.get("return_flight_number");
      const retNum = typeof ret === "string" ? ret.trim().toUpperCase() : "";
      if (retNum && !/^[A-Z0-9]{1,8}$/.test(retNum)) {
        return { error: "Return flight number can only use letters and digits (max 8)." };
      }
      await insertRoundTrip(parsed.data, retNum || null);
    } else {
      await insertFlight(parsed.data);
    }
  } catch (err) {
    return { error: friendlyDbError(err) };
  }
  refreshPages();
  redirect(roundTrip ? "/flights?msg=created-round-trip" : "/flights?msg=created"); // redirect() throws, so it stays outside the try block
}

export async function updateFlight(id: number, _prev: FormState, formData: FormData): Promise<FormState> {
  const parsed = parseFlightForm(formData);
  if (!parsed.ok) return { error: parsed.error };
  let found: boolean;
  try {
    found = await updateFlightRow(id, parsed.data);
  } catch (err) {
    return { error: friendlyDbError(err) };
  }
  if (!found) return { error: "That flight no longer exists." };
  refreshPages();
  redirect("/flights?msg=updated");
}

export async function deleteFlight(formData: FormData) {
  const id = Number(formData.get("flight_id"));
  if (!Number.isSafeInteger(id) || id <= 0) return;
  await deleteFlightRow(id);
  refreshPages();
  redirect("/flights?msg=deleted");
}
