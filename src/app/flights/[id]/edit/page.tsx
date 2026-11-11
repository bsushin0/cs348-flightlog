import { notFound } from "next/navigation";
import { getFlight, getLookups } from "@/lib/flights";
import { card } from "@/components/ui";
import FlightForm from "../../FlightForm";
import DeleteButton from "../../DeleteButton";
import { updateFlightAction } from "../../actions";

export default async function EditFlightPage({ params }: PageProps<"/flights/[id]/edit">) {
  const { id } = await params;
  if (!/^\d+$/.test(id)) notFound();
  const flightId = Number(id);

  const [flight, lookups] = await Promise.all([getFlight(flightId), getLookups()]);
  if (!flight) notFound();

  return (
    <main className="mx-auto w-full max-w-3xl px-6 py-10">
      <div className="flex items-end justify-between">
        <h1 className="text-2xl font-semibold text-black dark:text-zinc-50">
          Edit flight #{flight.flight_id}
        </h1>
        <DeleteButton flightId={flight.flight_id} label="Delete flight" />
      </div>
      <div className={`${card} mt-6`}>
        <FlightForm
          action={updateFlightAction.bind(null, flight.flight_id)}
          {...lookups}
          flight={flight}
          submitLabel="Save changes"
        />
      </div>
    </main>
  );
}
