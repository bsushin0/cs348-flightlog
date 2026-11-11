import { query } from "./db";

// These feed every dropdown / checkbox list in the UI.
// Nothing here is hard-coded: if a row is added to a table, it shows up.

export type Role = { role_code: string; label: string };
export type Airline = { airline_id: number; name: string; iata_code: string };
export type Airport = { airport_id: number; iata_code: string; name: string; city: string };
export type AircraftType = {
  aircraft_type_id: number;
  icao_code: string;
  manufacturer: string;
  model: string;
  category: string;
};

export function getRoles() {
  return query<Role>("SELECT role_code, label FROM flight_roles ORDER BY label");
}

export function getAirlines() {
  return query<Airline>("SELECT airline_id, name, iata_code FROM airlines ORDER BY name");
}

export function getAirports() {
  return query<Airport>(
    "SELECT airport_id, iata_code, name, city FROM airports ORDER BY iata_code",
  );
}

export function getAircraftTypes() {
  return query<AircraftType>(
    `SELECT aircraft_type_id, icao_code, manufacturer, model, category
       FROM aircraft_types ORDER BY manufacturer, model`,
  );
}

export async function getAircraftCategories(): Promise<string[]> {
  const rows = await query<{ category: string }>(
    "SELECT DISTINCT category FROM aircraft_types ORDER BY category",
  );
  return rows.map((r) => r.category);
}

export async function getFormLookups() {
  const [roles, airlines, airports, aircraftTypes] = await Promise.all([
    getRoles(),
    getAirlines(),
    getAirports(),
    getAircraftTypes(),
  ]);
  return { roles, airlines, airports, aircraftTypes };
}
