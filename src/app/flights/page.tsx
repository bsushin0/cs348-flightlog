import Link from "next/link";
import { listFlights } from "@/lib/flights";
import { formatDuration, roleLabel } from "@/lib/format";
import { card, primaryBtn, td, th } from "@/components/ui";
import DeleteButton from "./DeleteButton";

const savedMessages: Record<string, string> = {
  added: "Flight added.",
  updated: "Flight updated.",
  deleted: "Flight deleted.",
};

export default async function FlightsPage({ searchParams }: PageProps<"/flights">) {
  const { saved } = await searchParams;
  const flights = await listFlights();
  const message = typeof saved === "string" ? savedMessages[saved] : undefined;

  return (
    <main className="mx-auto w-full max-w-5xl px-6 py-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-black dark:text-zinc-50">Flights</h1>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
            {flights.length} flight{flights.length === 1 ? "" : "s"} logged
          </p>
        </div>
        <Link href="/flights/new" className={primaryBtn}>Add flight</Link>
      </div>

      {message && (
        <p className="mt-6 rounded-md bg-emerald-50 px-3 py-2 text-sm text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200">
          {message}
        </p>
      )}

      <div className={`${card} mt-6 overflow-x-auto p-0`}>
        <table className="w-full min-w-[760px]">
          <thead className="border-b border-black/[.08] dark:border-white/[.145]">
            <tr>
              <th className={th}>Date</th>
              <th className={th}>Role</th>
              <th className={th}>Flight</th>
              <th className={th}>Route</th>
              <th className={th}>Aircraft</th>
              <th className={th}>Duration</th>
              <th className={th}></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-black/[.06] dark:divide-white/[.08]">
            {flights.map((f) => (
              <tr key={f.flight_id}>
                <td className={td}>{f.flight_date}</td>
                <td className={td}>{roleLabel(f.role)}</td>
                <td className={td}>
                  {f.flight_number ?? "—"}
                  {f.airline_name && <span className="block text-xs text-zinc-500">{f.airline_name}</span>}
                </td>
                <td className={td}>{f.origin} → {f.destination}</td>
                <td className={td}>
                  {f.aircraft}
                  {f.tail_number && <span className="block text-xs text-zinc-500">{f.tail_number}</span>}
                </td>
                <td className={td}>{formatDuration(f.duration_minutes)}</td>
                <td className={`${td} whitespace-nowrap`}>
                  <div className="flex items-center gap-3">
                    <Link href={`/flights/${f.flight_id}/edit`} className="text-sm hover:underline">Edit</Link>
                    <DeleteButton flightId={f.flight_id} />
                  </div>
                </td>
              </tr>
            ))}
            {flights.length === 0 && (
              <tr>
                <td className={`${td} py-8 text-center text-zinc-500`} colSpan={7}>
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
