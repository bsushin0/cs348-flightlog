-- Sample data for AeroLog. Run after schema.sql.

INSERT INTO airlines (name, iata_code, icao_code, country) VALUES
    ('United Airlines',   'UA', 'UAL', 'United States'),
    ('American Airlines', 'AA', 'AAL', 'United States'),
    ('Delta Air Lines',   'DL', 'DAL', 'United States'),
    ('Southwest Airlines','WN', 'SWA', 'United States'),
    ('Alaska Airlines',   'AS', 'ASA', 'United States'),
    ('JetBlue',           'B6', 'JBU', 'United States'),
    ('Air India',         'AI', 'AIC', 'India'),
    ('Emirates',          'EK', 'UAE', 'United Arab Emirates'),
    ('Lufthansa',         'LH', 'DLH', 'Germany'),
    ('Republic Airways',  'YX', 'RPA', 'United States');

INSERT INTO airports (iata_code, icao_code, name, city, country) VALUES
    ('LAF', 'KLAF', 'Purdue University Airport',                  'West Lafayette', 'United States'),
    ('IND', 'KIND', 'Indianapolis International Airport',         'Indianapolis',   'United States'),
    ('ORD', 'KORD', 'O''Hare International Airport',              'Chicago',        'United States'),
    ('EWR', 'KEWR', 'Newark Liberty International Airport',       'Newark',         'United States'),
    ('JFK', 'KJFK', 'John F. Kennedy International Airport',      'New York',       'United States'),
    ('TTN', 'KTTN', 'Trenton-Mercer Airport',                     'Trenton',        'United States'),
    ('MKE', 'KMKE', 'Milwaukee Mitchell International Airport',   'Milwaukee',      'United States'),
    ('DFW', 'KDFW', 'Dallas Fort Worth International Airport',    'Dallas',         'United States'),
    ('ATL', 'KATL', 'Hartsfield-Jackson Atlanta International',   'Atlanta',        'United States'),
    ('SFO', 'KSFO', 'San Francisco International Airport',        'San Francisco',  'United States'),
    ('SEA', 'KSEA', 'Seattle-Tacoma International Airport',       'Seattle',        'United States'),
    ('DXB', 'OMDB', 'Dubai International Airport',                'Dubai',          'United Arab Emirates'),
    ('HYD', 'VOHS', 'Rajiv Gandhi International Airport',         'Hyderabad',      'India'),
    ('FRA', 'EDDF', 'Frankfurt Airport',                          'Frankfurt',      'Germany'),
    ('TYQ', 'KTYQ', 'Indianapolis Executive Airport',             'Zionsville',     'United States');

INSERT INTO aircraft_types (manufacturer, model, icao_code, category) VALUES
    ('Boeing',   '737-800',        'B738', 'Airliner'),
    ('Boeing',   '737 MAX 8',      'B38M', 'Airliner'),
    ('Boeing',   '737-900ER',      'B739', 'Airliner'),
    ('Boeing',   '787-9',          'B789', 'Airliner'),
    ('Boeing',   '777-300ER',      'B77W', 'Airliner'),
    ('Airbus',   'A320neo',        'A20N', 'Airliner'),
    ('Airbus',   'A321neo',        'A21N', 'Airliner'),
    ('Airbus',   'A380-800',       'A388', 'Airliner'),
    ('Embraer',  'E175',           'E75L', 'Regional'),
    ('Cessna',   '172S Skyhawk',   'C172', 'General Aviation'),
    ('Piper',    'PA-28 Warrior',  'P28A', 'General Aviation'),
    ('Cirrus',   'SR22',           'SR22', 'General Aviation'),
    ('Gulfstream','G650',          'GLF6', 'Business Jet');

-- Lookups by code keep the seed readable.
INSERT INTO flights (flight_date, role, flight_number, airline_id, aircraft_type_id,
                     origin_airport_id, destination_airport_id, duration_minutes, tail_number, notes)
SELECT f.flight_date::date, f.role, f.flight_number,
       al.airline_id, t.aircraft_type_id, o.airport_id, d.airport_id,
       f.duration_minutes, f.tail_number, f.notes
FROM (VALUES
    ('2025-08-17', 'passenger', 'UA1423', 'UA', 'B38M', 'EWR', 'ORD', 135, 'N17262', 'Back to campus for fall'),
    ('2025-08-17', 'passenger', 'YX3580', 'YX', 'E75L', 'ORD', 'LAF', 55,  'N107HQ', NULL),
    ('2025-09-06', 'piloted',   NULL,     NULL, 'C172', 'LAF', 'LAF', 78,  'N4210P', 'Pattern work, 6 landings'),
    ('2025-09-20', 'piloted',   NULL,     NULL, 'C172', 'LAF', 'TYQ', 42,  'N4210P', 'Short cross-country'),
    ('2025-09-20', 'piloted',   NULL,     NULL, 'C172', 'TYQ', 'LAF', 45,  'N4210P', NULL),
    ('2025-10-04', 'spotted',   'EK237',  'EK', 'B77W', 'ORD', 'DXB', NULL,'A6-EQK', 'Spotted from the cell phone lot'),
    ('2025-10-04', 'spotted',   'LH431',  'LH', 'A388', 'ORD', 'FRA', NULL,'D-AIMK', NULL),
    ('2025-11-25', 'passenger', 'DL2311', 'DL', 'A21N', 'IND', 'ATL', 95,  'N501DA', 'Thanksgiving'),
    ('2025-11-25', 'passenger', 'DL1580', 'DL', 'B738', 'ATL', 'EWR', 125, 'N3746H', NULL),
    ('2025-12-14', 'passenger', 'EK204',  'EK', 'A388', 'JFK', 'DXB', 735, 'A6-EVB', 'Winter break trip'),
    ('2025-12-15', 'passenger', 'EK528',  'EK', 'B77W', 'DXB', 'HYD', 220, 'A6-ENU', NULL),
    ('2026-01-03', 'passenger', 'AI101',  'AI', 'B77W', 'HYD', 'JFK', 960, 'VT-ALJ', NULL),
    ('2026-01-11', 'passenger', 'AA2101', 'AA', 'A21N', 'EWR', 'DFW', 225, 'N401AN', NULL),
    ('2026-01-11', 'passenger', 'AA3315', 'AA', 'E75L', 'DFW', 'IND', 140, 'N401YX', NULL),
    ('2026-02-07', 'piloted',   NULL,     NULL, 'P28A', 'LAF', 'IND', 50,  'N8152D', 'Class C practice'),
    ('2026-02-07', 'piloted',   NULL,     NULL, 'P28A', 'IND', 'LAF', 48,  'N8152D', NULL),
    ('2026-03-14', 'spotted',   'UA1',    'UA', 'B789', 'SFO', 'ORD', NULL,'N24976', NULL),
    ('2026-03-21', 'passenger', 'WN1876', 'WN', 'B38M', 'IND', 'EWR', 110, 'N8720L', 'Spring break'),
    ('2026-03-28', 'passenger', 'WN2245', 'WN', 'B738', 'EWR', 'IND', 120, 'N8642E', NULL),
    ('2026-04-18', 'piloted',   NULL,     NULL, 'SR22', 'LAF', 'MKE', 85,  'N22CX',  'First SR22 flight'),
    ('2026-04-18', 'piloted',   NULL,     NULL, 'SR22', 'MKE', 'LAF', 80,  'N22CX',  NULL),
    ('2026-05-09', 'passenger', 'AS11',   'AS', 'B739', 'EWR', 'SEA', 360, 'N492AS', NULL),
    ('2026-05-16', 'passenger', 'AS12',   'AS', 'B38M', 'SEA', 'EWR', 315, 'N913AK', NULL),
    ('2026-06-20', 'spotted',   NULL,     NULL, 'GLF6', 'TTN', 'MKE', NULL,'N650GX', 'Bizjet on the ramp'),
    ('2026-07-04', 'passenger', 'B6123',  'B6', 'A20N', 'JFK', 'SFO', 385, 'N2002J', NULL),
    ('2026-07-11', 'passenger', 'B6124',  'B6', 'A20N', 'SFO', 'JFK', 330, 'N2022J', NULL),
    ('2026-08-16', 'passenger', 'UA4512', 'YX', 'E75L', 'EWR', 'ORD', 140, 'N745YX', NULL),
    ('2026-09-12', 'piloted',   NULL,     NULL, 'C172', 'LAF', 'LAF', 66,  'N4210P', 'Night currency'),
    ('2026-10-10', 'spotted',   'LH433',  'LH', 'B789', 'ORD', 'FRA', NULL,'D-ABPA', NULL),
    ('2026-10-24', 'passenger', 'UA2290', 'UA', 'A20N', 'ORD', 'MKE', 50,  'N47504', 'Visit to Brookfield')
) AS f(flight_date, role, flight_number, airline_code, aircraft_code, origin_code, dest_code,
       duration_minutes, tail_number, notes)
LEFT JOIN airlines al ON al.iata_code = f.airline_code
JOIN aircraft_types t ON t.icao_code = f.aircraft_code
JOIN airports o ON o.iata_code = f.origin_code
JOIN airports d ON d.iata_code = f.dest_code;
