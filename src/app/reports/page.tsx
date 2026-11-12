import Link from "next/link";
import { formatMinutes } from "@/lib/format";
import { getAircraftCategories, getAirlines, getRoles } from "@/lib/lookups";
import { runReport, type ReportFilters } from "@/lib/report";

export const dynamic = "force-dynamic";

type SP = Record<string, string | string[] | undefined>;

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";
const many = (v: string | string[] | undefined) => (Array.isArray(v) ? v : v ? [v] : []);
const dateOrNull = (v: string) => (/^\d{4}-\d{2}-\d{2}$/.test(v) ? v : null);
const intOrNull = (v: string) => (/^\d+$/.test(v) && Number.isSafeInteger(Number(v)) ? Number(v) : null);

const input =
  "w-full rounded-lg border border-black/[.15] bg-white px-3 py-2 text-sm dark:border-white/[.2] dark:bg-zinc-900";
const label = "mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400";

export default async function ReportPage({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams;

  // Filter options come from the database, not from code.
  const [roles, airlines, categories] = await Promise.all([
    getRoles(),
    getAirlines(),
    getAircraftCategories(),
  ]);

  const selectedRoles = many(sp.role).filter((r) => roles.some((x) => x.role_code === r));
  const category = categories.includes(one(sp.category)) ? one(sp.category) : null;
  const filters: ReportFilters = {
    from: dateOrNull(one(sp.from)),
    to: dateOrNull(one(sp.to)),
    roles: selectedRoles,
    category,
    airlineId: intOrNull(one(sp.airline)),
    minMinutes: intOrNull(one(sp.minMinutes)),
  };

  const { summary, airports, byType, byRole, flights } = await runReport(filters);

  const card = "rounded-xl border border-black/[.08] bg-white p-4 dark:border-white/[.145] dark:bg-zinc-950";
  const th = "px-3 py-2";
  const td = "px-3 py-2";

  return (
    <main className="mx-auto w-full max-w-5xl px-6 py-10">
      <h1 className="text-2xl font-semibold">Flight report</h1>

      {/* key makes the form remount when the URL filters change, so Reset really clears every field */}
      <form key={JSON.stringify(sp)} method="get" className={`${card} mt-6 grid gap-4 sm:grid-cols-4`}>
        <div>
          <label className={label} htmlFor="from">From date</label>
          <input id="from" name="from" type="date" defaultValue={filters.from ?? ""} className={input} />
        </div>
        <div>
          <label className={label} htmlFor="to">To date</label>
          <input id="to" name="to" type="date" defaultValue={filters.to ?? ""} className={input} />
        </div>
        <div>
          <label className={label} htmlFor="category">Aircraft category</label>
          <select id="category" name="category" defaultValue={category ?? ""} className={input}>
            <option value="">All categories</option>
            {categories.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>
        <div>
          <label className={label} htmlFor="airline">Airline</label>
          <select id="airline" name="airline" defaultValue={filters.airlineId ?? ""} className={input}>
            <option value="">All airlines</option>
            {airlines.map((a) => (
              <option key={a.airline_id} value={a.airline_id}>{a.name}</option>
            ))}
          </select>
        </div>
        <div>
          <label className={label} htmlFor="minMinutes">Min duration (minutes)</label>
          <input id="minMinutes" name="minMinutes" type="number" min={1}
            defaultValue={filters.minMinutes ?? ""} className={input} />
        </div>
        <fieldset className="sm:col-span-2">
          <legend className={label}>Roles (none checked = all)</legend>
          <div className="flex flex-wrap gap-4 pt-1 text-sm">
            {roles.map((r) => (
              <label key={r.role_code} className="flex items-center gap-2">
                <input type="checkbox" name="role" value={r.role_code}
                  defaultChecked={selectedRoles.includes(r.role_code)} />
                {r.label}
              </label>
            ))}
          </div>
        </fieldset>
        <div className="flex items-end gap-3">
          <button type="submit"
            className="rounded-lg bg-black px-4 py-2 text-sm font-medium text-white dark:bg-white dark:text-black">
            Apply filters
          </button>
          <Link href="/reports" className="text-sm text-zinc-600 hover:underline dark:text-zinc-400">
            Reset
          </Link>
        </div>
      </form>

      <section className="mt-6 grid gap-4 sm:grid-cols-5">
        {[
          ["Flights", String(summary.flights)],
          ["Total time", formatMinutes(summary.total_minutes)],
          ["Average", formatMinutes(summary.avg_minutes)],
          ["Longest", formatMinutes(summary.longest_minutes)],
          ["Distance flown", `${summary.total_nm.toLocaleString("en-US")} nm`],
        ].map(([name, value]) => (
          <div key={name} className={card}>
            <div className="text-xs text-zinc-600 dark:text-zinc-400">{name}</div>
            <div className="mt-1 text-xl font-semibold">{value}</div>
          </div>
        ))}
      </section>

      <section className="mt-6 grid gap-4 sm:grid-cols-3">
        <div className={card}>
          <h2 className="text-sm font-semibold">By role</h2>
          <table className="mt-2 w-full text-sm">
            <tbody>
              {byRole.map((r) => (
                <tr key={r.label}>
                  <td className="py-1">{r.label}</td>
                  <td className="py-1 text-right">{r.flights}</td>
                  <td className="py-1 text-right text-zinc-500">{formatMinutes(r.minutes)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className={card}>
          <h2 className="text-sm font-semibold">Busiest airports</h2>
          <p className="text-xs text-zinc-500">Departures + arrivals</p>
          <table className="mt-2 w-full text-sm">
            <tbody>
              {airports.map((a) => (
                <tr key={a.iata_code}>
                  <td className="py-1">{a.iata_code}</td>
                  <td className="py-1 text-zinc-500">{a.name}</td>
                  <td className="py-1 text-right">{a.visits}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className={card}>
          <h2 className="text-sm font-semibold">By aircraft type</h2>
          <table className="mt-2 w-full text-sm">
            <tbody>
              {byType.map((t) => (
                <tr key={t.icao_code}>
                  <td className="py-1">{t.label}</td>
                  <td className="py-1 text-right">{t.flights}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <h2 className="mt-8 text-sm font-semibold">Matching flights ({flights.length})</h2>
      <div className="mt-2 overflow-x-auto rounded-xl border border-black/[.08] dark:border-white/[.145]">
        <table className="w-full text-left text-sm">
          <thead className="bg-zinc-100 text-xs uppercase text-zinc-600 dark:bg-zinc-900 dark:text-zinc-400">
            <tr>
              <th className={th}>Date</th><th className={th}>Role</th><th className={th}>Route</th>
              <th className={th}>Airline</th><th className={th}>Aircraft</th><th className={th}>Duration</th>
            </tr>
          </thead>
          <tbody>
            {flights.map((f) => (
              <tr key={f.flight_id} className="border-t border-black/[.06] dark:border-white/[.1]">
                <td className={`${td} whitespace-nowrap`}>{f.flight_date}</td>
                <td className={td}>{f.role_label}</td>
                <td className={`${td} whitespace-nowrap`}>{f.route}</td>
                <td className={td}>{f.airline_name ?? "Private"}</td>
                <td className={td}>{f.aircraft_label}</td>
                <td className={`${td} whitespace-nowrap`}>{formatMinutes(f.duration_minutes)}</td>
              </tr>
            ))}
            {flights.length === 0 && (
              <tr><td colSpan={6} className="px-3 py-6 text-center text-zinc-500">No flights match these filters.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </main>
  );
}
