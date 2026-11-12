import { getFormLookups } from "@/lib/lookups";
import FlightForm from "../FlightForm";
import { createFlight } from "../actions";

export const dynamic = "force-dynamic";

export default async function NewFlightPage() {
  // The dropdown options are read from the database on every request.
  const lookups = await getFormLookups();
  return (
    <main className="mx-auto w-full max-w-3xl px-6 py-10">
      <h1 className="mb-6 text-2xl font-semibold">Add a flight</h1>
      <FlightForm action={createFlight} submitLabel="Add flight" {...lookups} />
    </main>
  );
}
