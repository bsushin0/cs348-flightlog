import { withTransaction } from "./db";

export type ReportFilters = {
  from: string | null;       // YYYY-MM-DD
  to: string | null;         // YYYY-MM-DD
  roles: string[];           // empty = all roles
  category: string | null;   // aircraft category, null = all
  airlineId: number | null;  // null = all airlines
  minMinutes: number | null; // null = no minimum
};

export type Summary = {
  flights: number;
  total_minutes: number;
  avg_minutes: number | null;
  longest_minutes: number | null;
  total_nm: number;
};
export type AirportCount = { iata_code: string; name: string; visits: number };
export type TypeBreakdown = {
  icao_code: string; label: string; category: string; flights: number; minutes: number;
};
export type RoleBreakdown = { label: string; flights: number; minutes: number };
export type ReportFlight = {
  flight_id: number; flight_date: string; role_label: string; route: string;
  airline_name: string | null; aircraft_label: string; duration_minutes: number | null;
};

// Builds the WHERE clause. Values never get pasted into the SQL string:
// each one is pushed onto `params` and referenced as $1, $2, ...
function buildWhere(f: ReportFilters) {
  const conds: string[] = [];
  const params: unknown[] = [];
  const add = (sql: string, value: unknown) => {
    params.push(value);
    conds.push(sql.replace("?", `$${params.length}`));
  };
  if (f.from) add("f.flight_date >= ?::date", f.from);
  if (f.to) add("f.flight_date <= ?::date", f.to);
  if (f.roles.length > 0) add("f.role_code = ANY(?::text[])", f.roles);
  if (f.category) add("at.category = ?", f.category);
  if (f.airlineId !== null) add("f.airline_id = ?", f.airlineId);
  if (f.minMinutes !== null) add("f.duration_minutes >= ?", f.minMinutes);
  return { where: conds.length ? `WHERE ${conds.join(" AND ")}` : "", params };
}

// Every report section starts from the same filtered set of flights.
// Distance is the great-circle (haversine) distance in nautical miles,
// worked out from the airport coordinates.
const FILTERED_CTE = (where: string) => `
  WITH filtered AS (
    SELECT f.flight_id, f.flight_date, f.role_code, r.label AS role_label, r.onboard,
           f.duration_minutes, f.origin_airport_id, f.dest_airport_id,
           al.name AS airline_name,
           at.icao_code, at.category, at.manufacturer || ' ' || at.model AS aircraft_label,
           o.iata_code || ' → ' || d.iata_code AS route,
           2 * 3440.065 * asin(sqrt(
             sin(radians((d.latitude - o.latitude)::float8) / 2) ^ 2 +
             cos(radians(o.latitude::float8)) * cos(radians(d.latitude::float8)) *
             sin(radians((d.longitude - o.longitude)::float8) / 2) ^ 2
           )) AS nm
      FROM flights f
      JOIN flight_roles r    ON r.role_code = f.role_code
      JOIN aircraft_types at ON at.aircraft_type_id = f.aircraft_type_id
      JOIN airports o        ON o.airport_id = f.origin_airport_id
      JOIN airports d        ON d.airport_id = f.dest_airport_id
      LEFT JOIN airlines al  ON al.airline_id = f.airline_id
      ${where}
  )`;

export async function runReport(filters: ReportFilters) {
  const { where, params } = buildWhere(filters);
  const cte = FILTERED_CTE(where);

  // All five sections run in one REPEATABLE READ, read-only transaction on one
  // connection, so they see the same snapshot of the data. With separate
  // connections, a flight added between two of the queries could show up in the
  // summary but not in the breakdown. The queries run one after another because
  // a single connection can only run one at a time.
  return withTransaction(
    async (q) => {
      const summary = await q<Summary>(
        `${cte}
         SELECT COUNT(*)::int AS flights,
                COALESCE(SUM(duration_minutes), 0)::int AS total_minutes,
                ROUND(AVG(duration_minutes))::int AS avg_minutes,
                MAX(duration_minutes) AS longest_minutes,
                COALESCE(ROUND(SUM(nm) FILTER (WHERE onboard)), 0)::int AS total_nm
           FROM filtered`,
        params,
      );
      const airports = await q<AirportCount>(
        `${cte}
         SELECT a.iata_code, a.name, COUNT(*)::int AS visits
           FROM (SELECT origin_airport_id AS airport_id FROM filtered
                 UNION ALL
                 SELECT dest_airport_id FROM filtered) v
           JOIN airports a ON a.airport_id = v.airport_id
          GROUP BY a.airport_id, a.iata_code, a.name
          ORDER BY visits DESC, a.iata_code
          LIMIT 5`,
        params,
      );
      const byType = await q<TypeBreakdown>(
        `${cte}
         SELECT icao_code, aircraft_label AS label, category,
                COUNT(*)::int AS flights,
                COALESCE(SUM(duration_minutes), 0)::int AS minutes
           FROM filtered
          GROUP BY icao_code, aircraft_label, category
          ORDER BY flights DESC, icao_code`,
        params,
      );
      const byRole = await q<RoleBreakdown>(
        `${cte}
         SELECT role_label AS label, COUNT(*)::int AS flights,
                COALESCE(SUM(duration_minutes), 0)::int AS minutes
           FROM filtered
          GROUP BY role_label
          ORDER BY flights DESC, role_label`,
        params,
      );
      const flights = await q<ReportFlight>(
        `${cte}
         SELECT flight_id, to_char(flight_date, 'YYYY-MM-DD') AS flight_date,
                role_label, route, airline_name, aircraft_label, duration_minutes
           FROM filtered
          ORDER BY filtered.flight_date DESC, flight_id DESC`,
        params,
      );
      return { summary: summary[0], airports, byType, byRole, flights };
    },
    { isolation: "REPEATABLE READ", readOnly: true },
  );
}
