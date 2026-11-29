-- The six members with their first colors, as in shared/members.ts.
-- Safe to run again: members who are already there keep their color.

INSERT INTO members (id, name, color) VALUES
  ('kyle', 'Kyle Zoleta', 'mint'),
  ('yhvhan', 'Yhvhan Suba', 'sky'),
  ('carlos', 'Carlos David Jamandre', 'butter'),
  ('harry', 'Harry Nielsen Lagto', 'lavender'),
  ('bruce', 'Bruce Wilhem Cuevas', 'apricot'),
  ('mark', 'Mark Dwayne Dela Cruz', 'rose')
ON CONFLICT DO NOTHING;
