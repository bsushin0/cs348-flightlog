import { query } from "./db";
import type { AircraftType, Airline, Airport, FlightInput, FlightRow } from "./types";

export * from "./types";

// Dropdown options for the flight form and report filters. These come from
// the supporting tables, so anything added there shows up automatically.
export async function getLookups() {
  const [airlines, airports, aircraftTypes] = await Promise.all([
    query<Airline>("SELECT airline_id, name, iata_code FROM airlines ORDER BY name"),
    query<Airport>("SELECT airport_id, iata_code, name, city FROM airports ORDER BY iata_code"),
    query<AircraftType>(
      "SELECT aircraft_type_id, manufacturer, model, category FROM aircraft_types ORDER BY manufacturer, model",
    ),
  ]);
  return { airlines, airports, aircraftTypes };
}

const FLIGHT_SELECT = `
  SELECT f.flight_id,
         to_char(f.flight_date, 'YYYY-MM-DD') AS flight_date,
         f.role, f.flight_number,
         f.airline_id, al.name AS airline_name,
         f.aircraft_type_id, t.manufacturer || ' ' || t.model AS aircraft,
         f.origin_airport_id, o.iata_code AS origin,
         f.destination_airport_id, d.iata_code AS destination,
         f.duration_minutes, f.tail_number, f.notes
  FROM flights f
  LEFT JOIN airlines al ON al.airline_id = f.airline_id
  JOIN aircraft_types t ON t.aircraft_type_id = f.aircraft_type_id
  JOIN airports o ON o.airport_id = f.origin_airport_id
  JOIN airports d ON d.airport_id = f.destination_airport_id`;

export async function listFlights() {
  return query<FlightRow>(`${FLIGHT_SELECT} ORDER BY f.flight_date DESC, f.flight_id DESC`);
}

export async function getFlight(id: number) {
  const rows = await query<FlightRow>(`${FLIGHT_SELECT} WHERE f.flight_id = $1`, [id]);
  return rows[0] ?? null;
}

function inputParams(f: FlightInput) {
  return [
    f.flight_date,
    f.role,
    f.flight_number,
    f.airline_id,
    f.aircraft_type_id,
    f.origin_airport_id,
    f.destination_airport_id,
    f.duration_minutes,
    f.tail_number,
    f.notes,
  ];
}

export async function insertFlight(f: FlightInput) {
  const rows = await query<{ flight_id: number }>(
    `INSERT INTO flights (flight_date, role, flight_number, airline_id, aircraft_type_id,
                          origin_airport_id, destination_airport_id, duration_minutes,
                          tail_number, notes)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
     RETURNING flight_id`,
    inputParams(f),
  );
  return rows[0].flight_id;
}

export async function updateFlight(id: number, f: FlightInput) {
  const rows = await query<{ flight_id: number }>(
    `UPDATE flights
     SET flight_date = $1, role = $2, flight_number = $3, airline_id = $4,
         aircraft_type_id = $5, origin_airport_id = $6, destination_airport_id = $7,
         duration_minutes = $8, tail_number = $9, notes = $10
     WHERE flight_id = $11
     RETURNING flight_id`,
    [...inputParams(f), id],
  );
  return rows.length > 0;
}

export async function deleteFlight(id: number) {
  await query("DELETE FROM flights WHERE flight_id = $1", [id]);
}
