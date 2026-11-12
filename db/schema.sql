-- AeroLog schema (PostgreSQL). Safe to re-run: drops and recreates everything.
DROP TABLE IF EXISTS flights CASCADE;
DROP TABLE IF EXISTS flight_roles CASCADE;
DROP TABLE IF EXISTS aircraft_types CASCADE;
DROP TABLE IF EXISTS airports CASCADE;
DROP TABLE IF EXISTS airlines CASCADE;

CREATE TABLE airlines (
  airline_id  SERIAL PRIMARY KEY,
  name        TEXT NOT NULL,
  iata_code   CHAR(2) NOT NULL UNIQUE,
  icao_code   CHAR(3) NOT NULL UNIQUE,
  country     TEXT NOT NULL
);

CREATE TABLE airports (
  airport_id  SERIAL PRIMARY KEY,
  iata_code   CHAR(3) NOT NULL UNIQUE,
  icao_code   CHAR(4) NOT NULL UNIQUE,
  name        TEXT NOT NULL,
  city        TEXT NOT NULL,
  country     TEXT NOT NULL,
  latitude    NUMERIC(8,5) NOT NULL CHECK (latitude  BETWEEN -90  AND 90),
  longitude   NUMERIC(8,5) NOT NULL CHECK (longitude BETWEEN -180 AND 180)
);

CREATE TABLE aircraft_types (
  aircraft_type_id SERIAL PRIMARY KEY,
  icao_code        TEXT NOT NULL UNIQUE,
  manufacturer     TEXT NOT NULL,
  model            TEXT NOT NULL,
  category         TEXT NOT NULL
);

-- Lookup table so the allowed roles live in the database, not in the UI code.
CREATE TABLE flight_roles (
  role_code   TEXT PRIMARY KEY,
  label       TEXT NOT NULL,
  onboard     BOOLEAN NOT NULL   -- TRUE if the user was actually on the aircraft (counts toward hours/distance)
);

CREATE TABLE flights (
  flight_id           SERIAL PRIMARY KEY,
  flight_date         DATE NOT NULL,
  role_code           TEXT NOT NULL REFERENCES flight_roles(role_code) ON DELETE RESTRICT,
  airline_id          INTEGER REFERENCES airlines(airline_id) ON DELETE RESTRICT,   -- NULL for general aviation
  flight_number       TEXT,
  aircraft_type_id    INTEGER NOT NULL REFERENCES aircraft_types(aircraft_type_id) ON DELETE RESTRICT,
  registration        TEXT,
  origin_airport_id   INTEGER NOT NULL REFERENCES airports(airport_id) ON DELETE RESTRICT,
  dest_airport_id     INTEGER NOT NULL REFERENCES airports(airport_id) ON DELETE RESTRICT,
  duration_minutes    INTEGER CHECK (duration_minutes > 0),                          -- NULL when spotted (unknown)
  notes               TEXT,
  created_at          TIMESTAMPTZ NOT NULL DEFAULT now()
  -- origin and destination may match: local pattern flights take off and land at the same airport
);

-- Indexes for the report and the flight list (justified in detail in Stage 3).
CREATE INDEX idx_flights_date          ON flights (flight_date DESC);
CREATE INDEX idx_flights_role_date     ON flights (role_code, flight_date);
CREATE INDEX idx_flights_aircraft_type ON flights (aircraft_type_id);
CREATE INDEX idx_flights_airline       ON flights (airline_id);
CREATE INDEX idx_flights_origin        ON flights (origin_airport_id);
CREATE INDEX idx_flights_dest          ON flights (dest_airport_id);
