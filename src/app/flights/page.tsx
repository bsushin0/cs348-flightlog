import Link from "next/link";
import { listFlights } from "@/lib/flights";
import { formatMinutes } from "@/lib/format";
import DeleteButton from "./DeleteButton";

export const dynamic = "force-dynamic"; // always read the current rows

const messages: Record<string, string> = {
  created: "Flight added.",
  "created-round-trip": "Flight and return flight added.",
  updated: "Flight updated.",
  deleted: "Flight deleted.",
};

export default async function FlightsPage({
  searchParams,
}: {
  searchParams: Promise<{ msg?: string }>;
}) {
  const [{ msg }, flights] = await Promise.all([searchParams, listFlights()]);
  const banner = msg ? messages[msg] : undefined;

  return (
    <main className="mx-auto w-full max-w-5xl px-6 py-10">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Flight log</h1>
        <Link href="/flights/new"
          className="rounded-lg bg-black px-4 py-2 text-sm font-medium text-white dark:bg-white dark:text-black">
          Add flight
        </Link>
      </div>

      {banner && (
        <p className="mt-4 rounded-lg border border-green-300 bg-green-50 px-3 py-2 text-sm text-green-800 dark:border-green-900 dark:bg-green-950 dark:text-green-200">
          {banner}
        </p>
      )}

      <p className="mt-4 text-sm text-zinc-600 dark:text-zinc-400">{flights.length} flights</p>

      <div className="mt-2 overflow-x-auto rounded-xl border border-black/[.08] dark:border-white/[.145]">
        <table className="w-full text-left text-sm">
          <thead className="bg-zinc-100 text-xs uppercase text-zinc-600 dark:bg-zinc-900 dark:text-zinc-400">
            <tr>
              <th className="px-3 py-2">Date</th>
              <th className="px-3 py-2">Role</th>
              <th className="px-3 py-2">Route</th>
              <th className="px-3 py-2">Airline / flight</th>
              <th className="px-3 py-2">Aircraft</th>
              <th className="px-3 py-2">Duration</th>
              <th className="px-3 py-2" />
            </tr>
          </thead>
          <tbody>
            {flights.map((f) => (
              <tr key={f.flight_id} className="border-t border-black/[.06] dark:border-white/[.1]">
                <td className="whitespace-nowrap px-3 py-2">{f.flight_date}</td>
                <td className="px-3 py-2">{f.role_label}</td>
                <td className="whitespace-nowrap px-3 py-2">{f.origin_iata} → {f.dest_iata}</td>
                <td className="px-3 py-2">
                  {f.airline_name ?? "Private"}
                  {f.flight_number ? ` ${f.flight_number}` : ""}
                </td>
                <td className="px-3 py-2">
                  {f.aircraft_label}
                  {f.registration ? ` (${f.registration})` : ""}
                </td>
                <td className="whitespace-nowrap px-3 py-2">{formatMinutes(f.duration_minutes)}</td>
                <td className="px-3 py-2">
                  <div className="flex gap-3">
                    <Link href={`/flights/${f.flight_id}/edit`} className="hover:underline">Edit</Link>
                    <DeleteButton
                      id={f.flight_id}
                      summary={`${f.flight_date}  ${f.origin_iata} → ${f.dest_iata}`}
                    />
                  </div>
                </td>
              </tr>
            ))}
            {flights.length === 0 && (
              <tr>
                <td colSpan={7} className="px-3 py-6 text-center text-zinc-500">
                  No flights yet. Add your first one.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </main>
  );
}
