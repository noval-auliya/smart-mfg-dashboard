-- Seeder data
INSERT INTO machines(code, name, type, location) VALUES
  ('CNC-01', 'CNC #01', 'CNC', 'Line A'),
  ('MIL-02', 'Milling #02', 'Milling', 'Line B'),
  ('PRS-03', 'Press #03', 'Press', 'Line B'),
  ('ASM-04', 'Assembly #04', 'Assembly', 'Line C')
ON CONFLICT (code) DO NOTHING;

INSERT INTO operators(name, employee_code) VALUES
  ('Budi', 'OPR001'),
  ('Sari', 'OPR002'),
  ('Andi', 'OPR003')
ON CONFLICT (employee_code) DO NOTHING;
