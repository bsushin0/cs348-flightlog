import Link from "next/link";
import { getLookups } from "@/lib/flights";
import { CATEGORIES, parseFilters, runReport } from "@/lib/report";
import { formatDuration, formatHours, roleLabel } from "@/lib/format";
import { ROLES } from "@/lib/flights";
import { card, input, label, primaryBtn, secondaryBtn, td, th } from "@/components/ui";

function Stat({ title, value, sub }: { title: string; value: string; sub?: string }) {
  return (
    <div className={card}>
      <p className="text-xs font-medium text-zinc-500">{title}</p>
      <p className="mt-1 text-2xl font-semibold text-black dark:text-zinc-50">{value}</p>
      {sub && <p className="mt-1 text-xs text-zinc-500">{sub}</p>}
    </div>
  );
}

export default async function ReportPage({ searchParams }: PageProps<"/report">) {
  const filters = parseFilters(await searchParams);
  const [{ airlines, airports, aircraftTypes }, report] = await Promise.all([
    getLookups(),
    runReport(filters),
  ]);
  const { summary, topAirports, byType, byRole, flights } = report;
  const top = topAirports[0];

  return (
    <main className="mx-auto w-full max-w-5xl px-6 py-10">
      <h1 className="text-2xl font-semibold text-black dark:text-zinc-50">Flight report</h1>
      <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
        Filter your log and see the totals for just those flights.
      </p>

      {/* Plain GET form: the filters end up in the URL, so a report can be bookmarked. */}
      <form method="get" className={`${card} mt-6 grid gap-4 sm:grid-cols-3`}>
        <div>
          <label className={label} htmlFor="from">From date</label>
          <input id="from" name="from" type="date" defaultValue={filters.from} className={input} />
        </div>
        <div>
          <label className={label} htmlFor="to">To date</label>
          <input id="to" name="to" type="date" defaultValue={filters.to} className={input} />
        </div>
        <div>
          <label className={label} htmlFor="role">Role</label>
          <select id="role" name="role" defaultValue={filters.role} className={input}>
            <option value="">All roles</option>
            {ROLES.map((r) => <option key={r} value={r}>{roleLabel(r)}</option>)}
          </select>
        </div>
        <div>
          <label className={label} htmlFor="airline">Airline</label>
          <select id="airline" name="airline" defaultValue={filters.airlineId} className={input}>
            <option value="">All airlines</option>
            {airlines.map((a) => <option key={a.airline_id} value={a.airline_id}>{a.name}</option>)}
          </select>
        </div>
        <div>
          <label className={label} htmlFor="aircraft">Aircraft type</label>
          <select id="aircraft" name="aircraft" defaultValue={filters.aircraftTypeId} className={input}>
            <option value="">All aircraft</option>
            {aircraftTypes.map((t) => (
              <option key={t.aircraft_type_id} value={t.aircraft_type_id}>{t.manufacturer} {t.model}</option>
            ))}
          </select>
        </div>
        <div>
          <label className={label} htmlFor="category">Aircraft category</label>
          <select id="category" name="category" defaultValue={filters.category} className={input}>
            <option value="">All categories</option>
            {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
        <div>
          <label className={label} htmlFor="airport">Airport (from or to)</label>
          <select id="airport" name="airport" defaultValue={filters.airportId} className={input}>
            <option value="">All airports</option>
            {airports.map((a) => <option key={a.airport_id} value={a.airport_id}>{a.iata_code} · {a.city}</option>)}
          </select>
        </div>
        <div className="flex items-end gap-3 sm:col-span-2">
          <button type="submit" className={primaryBtn}>Run report</button>
          <Link href="/report" className={secondaryBtn}>Clear filters</Link>
        </div>
      </form>

      <section className="mt-8 grid gap-4 sm:grid-cols-3">
        <Stat title="Flights" value={String(summary.flight_count)} sub={`${summary.timed_count} with a recorded duration`} />
        <Stat title="Total hours" value={formatHours(summary.total_minutes)} sub={formatDuration(summary.total_minutes)} />
        <Stat title="Average duration" value={formatDuration(summary.avg_minutes)} />
        <Stat title="Longest flight" value={formatDuration(summary.longest_minutes)} />
        <Stat title="Airports visited" value={String(summary.airport_count)} />
        <Stat
          title="Most visited airport"
          value={top ? top.iata_code : "—"}
          sub={top ? `${top.name} · ${top.visits} visit${top.visits === 1 ? "" : "s"}` : undefined}
        />
      </section>

      <section className="mt-8 grid gap-6 lg:grid-cols-3">
        <div className={`${card} overflow-x-auto p-0 lg:col-span-2`}>
          <h2 className="px-5 pt-4 text-sm font-semibold text-black dark:text-zinc-50">By aircraft type</h2>
          <table className="mt-2 w-full">
            <thead>
              <tr>
                <th className={th}>Aircraft</th>
                <th className={th}>Category</th>
                <th className={th}>Flights</th>
                <th className={th}>Hours</th>
                <th className={th}>Avg</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/[.06] dark:divide-white/[.08]">
              {byType.map((t) => (
                <tr key={t.aircraft}>
                  <td className={td}>{t.aircraft}</td>
                  <td className={td}>{t.category}</td>
                  <td className={td}>{t.flights}</td>
                  <td className={td}>{formatHours(t.total_minutes)}</td>
                  <td className={td}>{formatDuration(t.avg_minutes)}</td>
                </tr>
              ))}
              {byType.length === 0 && (
                <tr><td colSpan={5} className={`${td} text-zinc-500`}>No flights match these filters.</td></tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="grid gap-6">
          <div className={card}>
            <h2 className="text-sm font-semibold text-black dark:text-zinc-50">By role</h2>
            <ul className="mt-3 space-y-2 text-sm">
              {byRole.map((r) => (
                <li key={r.role} className="flex justify-between text-zinc-700 dark:text-zinc-300">
                  <span>{roleLabel(r.role)}</span>
                  <span>{r.flights} · {formatHours(r.total_minutes)} h</span>
                </li>
              ))}
              {byRole.length === 0 && <li className="text-zinc-500">—</li>}
            </ul>
          </div>
          <div className={card}>
            <h2 className="text-sm font-semibold text-black dark:text-zinc-50">Top airports</h2>
            <ul className="mt-3 space-y-2 text-sm">
              {topAirports.map((a) => (
                <li key={a.iata_code} className="flex justify-between text-zinc-700 dark:text-zinc-300">
                  <span>{a.iata_code}</span>
                  <span>{a.visits}</span>
                </li>
              ))}
              {topAirports.length === 0 && <li className="text-zinc-500">—</li>}
            </ul>
          </div>
        </div>
      </section>

      <section className={`${card} mt-8 overflow-x-auto p-0`}>
        <h2 className="px-5 pt-4 text-sm font-semibold text-black dark:text-zinc-50">
          Matching flights ({flights.length})
        </h2>
        <table className="mt-2 w-full min-w-[640px]">
          <thead>
            <tr>
              <th className={th}>Date</th>
              <th className={th}>Role</th>
              <th className={th}>Flight</th>
              <th className={th}>Route</th>
              <th className={th}>Aircraft</th>
              <th className={th}>Duration</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-black/[.06] dark:divide-white/[.08]">
            {flights.map((f) => (
              <tr key={f.flight_id}>
                <td className={td}>{f.flight_date}</td>
                <td className={td}>{roleLabel(f.role)}</td>
                <td className={td}>{f.flight_number ?? "—"}</td>
                <td className={td}>{f.origin} → {f.destination}</td>
                <td className={td}>{f.aircraft}</td>
                <td className={td}>{formatDuration(f.duration_minutes)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </main>
  );
}
