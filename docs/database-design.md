# AeroLog: Database Design (Stage 2)

AeroLog is a flight log for pilots, frequent flyers and plane spotters. The database is PostgreSQL (hosted on Neon). The full schema is in `db/schema.sql` and the sample data is in `db/seed.sql`.

The idea behind the design is simple. A flight is the main thing a user records, and everything else it refers to (airline, airport, aircraft type, role) is stored once in its own table. A flight row only holds foreign keys to those tables, so "Boeing 787-9" or "O'Hare" is never typed out twice and never spelled two different ways.

## Tables

### airlines
| Column | Type | Notes |
|---|---|---|
| airline_id | SERIAL | **Primary key** |
| name | TEXT | NOT NULL |
| iata_code | CHAR(2) | NOT NULL, UNIQUE |
| icao_code | CHAR(3) | NOT NULL, UNIQUE |
| country | TEXT | NOT NULL |

### airports
| Column | Type | Notes |
|---|---|---|
| airport_id | SERIAL | **Primary key** |
| iata_code | CHAR(3) | NOT NULL, UNIQUE |
| icao_code | CHAR(4) | NOT NULL, UNIQUE |
| name, city, country | TEXT | NOT NULL |
| latitude, longitude | NUMERIC(8,5) | NOT NULL, CHECK within valid range. Used to compute flight distance. |

### aircraft_types
| Column | Type | Notes |
|---|---|---|
| aircraft_type_id | SERIAL | **Primary key** |
| icao_code | TEXT | NOT NULL, UNIQUE (for example B789) |
| manufacturer, model | TEXT | NOT NULL |
| category | TEXT | NOT NULL (Narrowbody jet, Widebody jet, Regional jet, Light piston). Used as a report filter. |

### flight_roles
| Column | Type | Notes |
|---|---|---|
| role_code | TEXT | **Primary key** (piloted, passenger, spotted) |
| label | TEXT | NOT NULL |
| onboard | BOOLEAN | NOT NULL. True if the user was actually on the aircraft, so it counts toward time and distance. |

### flights (the main table)
| Column | Type | Notes |
|---|---|---|
| flight_id | SERIAL | **Primary key** |
| flight_date | DATE | NOT NULL |
| role_code | TEXT | NOT NULL, **FK** to flight_roles(role_code) |
| airline_id | INTEGER | **FK** to airlines(airline_id). NULL for private / general aviation flights. |
| flight_number | TEXT | Optional |
| aircraft_type_id | INTEGER | NOT NULL, **FK** to aircraft_types(aircraft_type_id) |
| registration | TEXT | Optional tail number |
| origin_airport_id | INTEGER | NOT NULL, **FK** to airports(airport_id) |
| dest_airport_id | INTEGER | NOT NULL, **FK** to airports(airport_id) |
| duration_minutes | INTEGER | CHECK > 0. NULL when unknown (for example a spotted flight). |
| notes | TEXT | Optional |
| created_at | TIMESTAMPTZ | NOT NULL, defaults to now() |

All foreign keys use `ON DELETE RESTRICT`. You can't delete an airport, airline or aircraft type that a logged flight still uses, which is what I want for a logbook.

## Relationships

```mermaid
erDiagram
  flight_roles ||--o{ flights : "role_code"
  airlines     |o--o{ flights : "airline_id (optional)"
  aircraft_types ||--o{ flights : "aircraft_type_id"
  airports     ||--o{ flights : "origin_airport_id"
  airports     ||--o{ flights : "dest_airport_id"
```

`flights` has two foreign keys into `airports`, one for where it left from and one for where it landed.

## Design decisions

**Role is a table, not a hard-coded list.** I could have used a CHECK constraint on a text column, but then the allowed roles would also have to be typed into the form. With `flight_roles`, the Role dropdown on the flight form and the role checkboxes on the report are both built from this table.

**Airline is optional.** A flight in a Cessna 172 has no airline. Making `airline_id` nullable is simpler than adding a fake "Private" airline row.

**Duration is optional.** If I spot a plane from the ground I don't know how long its flight took, so duration can be NULL. Averages and totals in the report skip those rows.

**Origin and destination can be the same airport.** My first version had a CHECK that they must differ. The seed data caught it right away, because pattern work in a training airplane takes off and lands at the same field. I removed the check.

**Distance is calculated, not stored.** Distance can be worked out from the airport coordinates (great-circle formula in the report query), so storing it would only create a second value that could disagree with the first.

**Single user for now.** There is no users table or login. Every row belongs to one logbook. If I add accounts later, `flights` would get a `user_id` foreign key.

## Indexes

The schema already creates indexes on `flights` for the date, the role plus date, and each foreign key column. The Stage 3 demo explains which query uses each one.

## Normalization

Every non-key column depends only on its table's primary key. Airline, airport and aircraft details live in their own tables, and `flights` stores only ids, so the tables are in third normal form.
