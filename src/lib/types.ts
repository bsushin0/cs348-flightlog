// Shared types and constants. No database imports here, so client components can use this file.

export const ROLES = ["piloted", "passenger", "spotted"] as const;
export type Role = (typeof ROLES)[number];

export type Airline = { airline_id: number; name: string; iata_code: string | null };
export type Airport = { airport_id: number; iata_code: string; name: string; city: string };
export type AircraftType = {
  aircraft_type_id: number;
  manufacturer: string;
  model: string;
  category: string;
};

export type FlightRow = {
  flight_id: number;
  flight_date: string;
  role: Role;
  flight_number: string | null;
  airline_id: number | null;
  airline_name: string | null;
  aircraft_type_id: number;
  aircraft: string;
  origin_airport_id: number;
  origin: string;
  destination_airport_id: number;
  destination: string;
  duration_minutes: number | null;
  tail_number: string | null;
  notes: string | null;
};

export type FlightInput = {
  flight_date: string;
  role: Role;
  flight_number: string | null;
  airline_id: number | null;
  aircraft_type_id: number;
  origin_airport_id: number;
  destination_airport_id: number;
  duration_minutes: number | null;
  tail_number: string | null;
  notes: string | null;
};
