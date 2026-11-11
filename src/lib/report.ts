import { query } from "./db";
import { ROLES, type FlightRow } from "./flights";

export type ReportFilters = {
  from: string;
  to: string;
  role: string;
  airlineId: string;
  aircraftTypeId: string;
  category: string;
  airportId: string;
};

type Params = Record<string, string | string[] | undefined>;

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const ID_RE = /^\d+$/;
export const CATEGORIES = ["Airliner", "Regional", "Business Jet", "General Aviation", "Helicopter"];

function one(v: string | string[] | undefined) {
  return (Array.isArray(v) ? v[0] : v)?.trim() ?? "";
}

// Anything that doesn't look valid is dropped, so a bad URL just means "no filter".
export function parseFilters(sp: Params): ReportFilters {
  const from = one(sp.from);
  const to = one(sp.to);
  const role = one(sp.role);
  const airlineId = one(sp.airline);
  const aircraftTypeId = one(sp.aircraft);
  const category = one(sp.category);
  const airportId = one(sp.airport);
  return {
    from: DATE_RE.test(from) ? from : "",
    to: DATE_RE.test(to) ? to : "",
    role: (ROLES as readonly string[]).includes(role) ? role : "",
    airlineId: ID_RE.test(airlineId) ? airlineId : "",
    aircraftTypeId: ID_RE.test(aircraftTypeId) ? aircraftTypeId : "",
    category: CATEGORIES.includes(category) ? category : "",
    airportId: ID_RE.test(airportId) ? airportId : "",
  };
}

// Builds the WHERE clause from the filters. Only placeholders ($n) go into the
// SQL text; the filter values themselves are passed separately as parameters.
function buildWhere(f: ReportFilters) {
  const clauses: string[] = [];
  const params: unknown[] = [];
  const add = (sql: string, value: unknown) => {
    params.push(value);
    clauses.push(sql.replace("?", `$${params.length}`));
  };
  if (f.from) add("f.flight_date >= ?", f.from);
  if (f.to) add("f.flight_date <= ?", f.to);
  if (f.role) add("f.role = ?", f.role);
  if (f.airlineId) add("f.airline_id = ?", Number(f.airlineId));
  if (f.aircraftTypeId) add("f.aircraft_type_id = ?", Number(f.aircraftTypeId));
  if (f.category) add("t.category = ?", f.category);
  if (f.airportId) {
    params.push(Number(f.airportId));
    const n = `$${params.length}`;
    clauses.push(`(f.origin_airport_id = ${n} OR f.destination_airport_id = ${n})`);
  }
  return { where: clauses.length ? `WHERE ${clauses.join(" AND ")}` : "", params };
}

const FROM_JOINS = `
  FROM flights f
  LEFT JOIN airlines al ON al.airline_id = f.airline_id
  JOIN aircraft_types t ON t.aircraft_type_id = f.aircraft_type_id
  JOIN airports o ON o.airport_id = f.origin_airport_id
  JOIN airports d ON d.airport_id = f.destination_airport_id`;

export type Summary = {
  flight_count: number;
  timed_count: number;
  total_minutes: number;
  avg_minutes: number | null;
  longest_minutes: number | null;
  airport_count: number;
};

export type AirportVisit = { iata_code: string; name: string; visits: number };
export type TypeBreakdown = {
  aircraft: string;
  category: string;
  flights: number;
  total_minutes: number;
  avg_minutes: number | null;
};
export type RoleBreakdown = { role: string; flights: number; total_minutes: number };

export async function runReport(f: ReportFilters) {
  const { where, params } = buildWhere(f);

  const summaryQ = query<Summary>(
    `SELECT COUNT(*)::int AS flight_count,
            COUNT(f.duration_minutes)::int AS timed_count,
            COALESCE(SUM(f.duration_minutes), 0)::int AS total_minutes,
            ROUND(AVG(f.duration_minutes))::int AS avg_minutes,
            MAX(f.duration_minutes) AS longest_minutes,
            (SELECT COUNT(DISTINCT a) FROM (
                SELECT f.origin_airport_id AS a ${FROM_JOINS} ${where}
                UNION
                SELECT f.destination_airport_id ${FROM_JOINS} ${where}) x)::int AS airport_count
     ${FROM_JOINS} ${where}`,
    params,
  );

  // An airport counts once per flight that departs from or arrives at it.
  const topAirportsQ = query<AirportVisit>(
    `SELECT ap.iata_code, ap.name, COUNT(*)::int AS visits
     FROM (SELECT f.origin_airport_id AS airport_id ${FROM_JOINS} ${where}
           UNION ALL
           SELECT f.destination_airport_id ${FROM_JOINS} ${where}) v
     JOIN airports ap ON ap.airport_id = v.airport_id
     GROUP BY ap.iata_code, ap.name
     ORDER BY visits DESC, ap.iata_code
     LIMIT 5`,
    params,
  );

  const byTypeQ = query<TypeBreakdown>(
    `SELECT t.manufacturer || ' ' || t.model AS aircraft, t.category,
            COUNT(*)::int AS flights,
            COALESCE(SUM(f.duration_minutes), 0)::int AS total_minutes,
            ROUND(AVG(f.duration_minutes))::int AS avg_minutes
     ${FROM_JOINS} ${where}
     GROUP BY t.aircraft_type_id, t.manufacturer, t.model, t.category
     ORDER BY flights DESC, total_minutes DESC`,
    params,
  );

  const byRoleQ = query<RoleBreakdown>(
    `SELECT f.role, COUNT(*)::int AS flights,
            COALESCE(SUM(f.duration_minutes), 0)::int AS total_minutes
     ${FROM_JOINS} ${where}
     GROUP BY f.role
     ORDER BY flights DESC`,
    params,
  );

  const flightsQ = query<FlightRow>(
    `SELECT f.flight_id, to_char(f.flight_date, 'YYYY-MM-DD') AS flight_date, f.role,
            f.flight_number, f.airline_id, al.name AS airline_name,
            f.aircraft_type_id, t.manufacturer || ' ' || t.model AS aircraft,
            f.origin_airport_id, o.iata_code AS origin,
            f.destination_airport_id, d.iata_code AS destination,
            f.duration_minutes, f.tail_number, f.notes
     ${FROM_JOINS} ${where}
     ORDER BY f.flight_date DESC, f.flight_id DESC`,
    params,
  );

  const [summary, topAirports, byType, byRole, flights] = await Promise.all([
    summaryQ,
    topAirportsQ,
    byTypeQ,
    byRoleQ,
    flightsQ,
  ]);
  return { summary: summary[0], topAirports, byType, byRole, flights };
}
