-- AeroLog schema (PostgreSQL)
-- Main table: flights. Supporting tables: airlines, airports, aircraft_types.
-- Running this file drops and recreates every AeroLog table.

DROP TABLE IF EXISTS flights;
DROP TABLE IF EXISTS aircraft_types;
DROP TABLE IF EXISTS airports;
DROP TABLE IF EXISTS airlines;

CREATE TABLE airlines (
    airline_id  SERIAL PRIMARY KEY,
    name        VARCHAR(100) NOT NULL UNIQUE,
    iata_code   CHAR(2) UNIQUE,
    icao_code   CHAR(3) UNIQUE,
    country     VARCHAR(60) NOT NULL
);

CREATE TABLE airports (
    airport_id  SERIAL PRIMARY KEY,
    iata_code   CHAR(3) NOT NULL UNIQUE,
    icao_code   CHAR(4) UNIQUE,
    name        VARCHAR(120) NOT NULL,
    city        VARCHAR(80) NOT NULL,
    country     VARCHAR(60) NOT NULL
);

CREATE TABLE aircraft_types (
    aircraft_type_id SERIAL PRIMARY KEY,
    manufacturer     VARCHAR(60) NOT NULL,
    model            VARCHAR(60) NOT NULL,
    icao_code        VARCHAR(4) UNIQUE,
    category         VARCHAR(20) NOT NULL
        CHECK (category IN ('Airliner', 'Regional', 'Business Jet', 'General Aviation', 'Helicopter')),
    UNIQUE (manufacturer, model)
);

CREATE TABLE flights (
    flight_id              SERIAL PRIMARY KEY,
    flight_date            DATE NOT NULL,
    role                   VARCHAR(10) NOT NULL
        CHECK (role IN ('piloted', 'passenger', 'spotted')),
    flight_number          VARCHAR(10),
    airline_id             INT REFERENCES airlines (airline_id) ON DELETE RESTRICT,
    aircraft_type_id       INT NOT NULL REFERENCES aircraft_types (aircraft_type_id) ON DELETE RESTRICT,
    origin_airport_id      INT NOT NULL REFERENCES airports (airport_id) ON DELETE RESTRICT,
    destination_airport_id INT NOT NULL REFERENCES airports (airport_id) ON DELETE RESTRICT,
    duration_minutes       INT CHECK (duration_minutes IS NULL OR duration_minutes BETWEEN 1 and 1440),
    tail_number            VARCHAR(10),
    notes                  VARCHAR(500),
    created_at             TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Indexes for the columns the report filters and groups on.
CREATE INDEX idx_flights_date          ON flights (flight_date);
CREATE INDEX idx_flights_role          ON flights (role);
CREATE INDEX idx_flights_airline       ON flights (airline_id);
CREATE INDEX idx_flights_aircraft_type ON flights (aircraft_type_id);
CREATE INDEX idx_flights_origin        ON flights (origin_airport_id);
CREATE INDEX idx_flights_destination   ON flights (destination_airport_id);
