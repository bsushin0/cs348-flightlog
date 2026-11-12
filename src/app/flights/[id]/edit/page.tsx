import { notFound } from "next/navigation";
import { getFlight } from "@/lib/flights";
import { getFormLookups } from "@/lib/lookups";
import FlightForm from "../../FlightForm";
import { updateFlight } from "../../actions";

export const dynamic = "force-dynamic";

export default async function EditFlightPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id: rawId } = await params;
  const id = /^\d+$/.test(rawId) ? Number(rawId) : NaN;
  if (!Number.isSafeInteger(id)) notFound();

  const [flight, lookups] = await Promise.all([getFlight(id), getFormLookups()]);
  if (!flight) notFound();

  return (
    <main className="mx-auto w-full max-w-3xl px-6 py-10">
      <h1 className="mb-6 text-2xl font-semibold">Edit flight</h1>
      <FlightForm
        action={updateFlight.bind(null, id)}
        initial={flight}
        submitLabel="Save changes"
        {...lookups}
      />
    </main>
  );
}
