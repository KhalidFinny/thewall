insert into public.posts (author, body, created_at) values
  ('Anna', 'Hey Greg, did you debug your coffee maker yet? Last cup tasted like JavaScript errors.', now() - interval '2 hours'),
  ('Adelaida', 'Greg, saw your last coding session, pretty sure you broke Stack Overflow again! 🚨', now() - interval '3 hours'),
  ('Juho', 'Greg, are you still coding in pajamas, or have you upgraded to full-time sweatpants mode?', now() - interval '4 hours'),
  ('Maija', 'Greg, rumor has it your computer has more stickers than code running on it. Confirm?', now() - interval '5 hours'),
  ('Alex', 'Yo Greg, just pulled an all-nighter on the assignment. Turns out sleep deprivation doesn''t improve coding skills. Weird!', now() - interval '6 hours'),
  ('Sheryl', 'Greg, when are we gonna deploy your latest dance moves to production? #AgileDancer', now() - interval '8 hours');
