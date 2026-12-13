import { query, withTransaction } from "./db";

export type FlightRow = {
  flight_id: number;
  flight_date: string; // YYYY-MM-DD
  role_code: string;
  role_label: string;
  airline_id: number | null;
  airline_name: string | null;
  flight_number: string | null;
  aircraft_type_id: number;
  aircraft_label: string;
  registration: string | null;
  origin_airport_id: number;
  origin_iata: string;
  dest_airport_id: number;
  dest_iata: string;
  duration_minutes: number | null;
  notes: string | null;
};

export type FlightInput = {
  flight_date: string;
  role_code: string;
  airline_id: number | null;
  flight_number: string | null;
  aircraft_type_id: number;
  registration: string | null;
  origin_airport_id: number;
  dest_airport_id: number;
  duration_minutes: number | null;
  notes: string | null;
};

const FLIGHT_SELECT = `
  SELECT f.flight_id,
         to_char(f.flight_date, 'YYYY-MM-DD') AS flight_date,
         f.role_code, r.label AS role_label,
         f.airline_id, al.name AS airline_name,
         f.flight_number,
         f.aircraft_type_id, at.manufacturer || ' ' || at.model AS aircraft_label,
         f.registration,
         f.origin_airport_id, o.iata_code AS origin_iata,
         f.dest_airport_id,   d.iata_code AS dest_iata,
         f.duration_minutes, f.notes
    FROM flights f
    JOIN flight_roles r    ON r.role_code = f.role_code
    JOIN aircraft_types at ON at.aircraft_type_id = f.aircraft_type_id
    JOIN airports o        ON o.airport_id = f.origin_airport_id
    JOIN airports d        ON d.airport_id = f.dest_airport_id
    LEFT JOIN airlines al  ON al.airline_id = f.airline_id`;

export function listFlights() {
  return query<FlightRow>(`${FLIGHT_SELECT} ORDER BY f.flight_date DESC, f.flight_id DESC`);
}

export async function getFlight(id: number) {
  const rows = await query<FlightRow>(`${FLIGHT_SELECT} WHERE f.flight_id = $1`, [id]);
  return rows[0] ?? null;
}

export async function insertFlight(f: FlightInput) {
  await query(
    `INSERT INTO flights (flight_date, role_code, airline_id, flight_number, aircraft_type_id,
                          registration, origin_airport_id, dest_airport_id, duration_minutes, notes)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)`,
    [
      f.flight_date, f.role_code, f.airline_id, f.flight_number, f.aircraft_type_id,
      f.registration, f.origin_airport_id, f.dest_airport_id, f.duration_minutes, f.notes,
    ],
  );
}

export async function updateFlightRow(id: number, f: FlightInput): Promise<boolean> {
  const rows = await query(
    `UPDATE flights
        SET flight_date = $1, role_code = $2, airline_id = $3, flight_number = $4,
            aircraft_type_id = $5, registration = $6, origin_airport_id = $7,
            dest_airport_id = $8, duration_minutes = $9, notes = $10
      WHERE flight_id = $11
      RETURNING flight_id`,
    [
      f.flight_date, f.role_code, f.airline_id, f.flight_number, f.aircraft_type_id,
      f.registration, f.origin_airport_id, f.dest_airport_id, f.duration_minutes, f.notes, id,
    ],
  );
  return rows.length > 0;
}

export async function deleteFlightRow(id: number) {
  await query("DELETE FROM flights WHERE flight_id = $1", [id]);
}

const INSERT_FLIGHT_SQL = `INSERT INTO flights (flight_date, role_code, airline_id, flight_number, aircraft_type_id,
                          registration, origin_airport_id, dest_airport_id, duration_minutes, notes)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)`;

function flightParams(f: FlightInput): unknown[] {
  return [
    f.flight_date, f.role_code, f.airline_id, f.flight_number, f.aircraft_type_id,
    f.registration, f.origin_airport_id, f.dest_airport_id, f.duration_minutes, f.notes,
  ];
}

// Logs a flight and its return leg as one unit. The return leg swaps origin and
// destination and keeps the same date, role, airline and aircraft. Both inserts
// are in one transaction: if the second fails, the first is rolled back too.
// `returnFlightNumber` is optional because the return usually has its own number.
export async function insertRoundTrip(f: FlightInput, returnFlightNumber: string | null) {
  await withTransaction(async (q) => {
    await q(INSERT_FLIGHT_SQL, flightParams(f));
    await q(
      INSERT_FLIGHT_SQL,
      flightParams({
        ...f,
        flight_number: returnFlightNumber,
        origin_airport_id: f.dest_airport_id,
        dest_airport_id: f.origin_airport_id,
      }),
    );
  });
}
