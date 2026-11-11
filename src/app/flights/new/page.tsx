import { connection } from "next/server";
import { getLookups } from "@/lib/flights";
import { card } from "@/components/ui";
import FlightForm from "../FlightForm";
import { createFlightAction } from "../actions";

export default async function NewFlightPage() {
  await connection();
  const { airlines, airports, aircraftTypes } = await getLookups();
  return (
    <main className="mx-auto w-full max-w-3xl px-6 py-10">
      <h1 className="text-2xl font-semibold text-black dark:text-zinc-50">Add a flight</h1>
      <div className={`${card} mt-6`}>
        <FlightForm
          action={createFlightAction}
          airlines={airlines}
          airports={airports}
          aircraftTypes={aircraftTypes}
          submitLabel="Add flight"
        />
      </div>
    </main>
  );
}
