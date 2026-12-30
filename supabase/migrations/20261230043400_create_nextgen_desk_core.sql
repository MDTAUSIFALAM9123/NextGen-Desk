/*
# Create NextGen Desk core workspace

1. New Tables
- `contacts` stores shared agency contacts across the NextGen and UpSkills workspaces, including contact details, qualification, follow-up dates, and workspace-specific partnership fields.
- `follow_ups` stores scheduled conversations linked to contacts, with due time, category, method, notes, and completion state.
- `activities` stores the contact timeline for additions, status changes, notes, calls, WhatsApp actions, and follow-up events.

2. Security
- Row level security is enabled on all three tables.
- This is an internal single-tenant tool without database authentication, so anon and authenticated roles receive CRUD access through explicit policies.
- Foreign-key cleanup removes follow-ups and activities when a contact is intentionally deleted.

3. Important Notes
- The browser uses the anon key and the policies intentionally allow this shared workspace to read and write its own data.
- No database authentication, passwords, or user ownership columns are created because the requested login is static and client-side only.
*/

CREATE TABLE IF NOT EXISTS public.contacts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace text NOT NULL CHECK (workspace IN ('nextgen', 'upskills')),
  name text NOT NULL,
  company text NOT NULL DEFAULT '',
  phone text NOT NULL DEFAULT '',
  whatsapp text NOT NULL DEFAULT '',
  email text NOT NULL DEFAULT '',
  city text NOT NULL DEFAULT '',
  address text NOT NULL DEFAULT '',
  service text NOT NULL DEFAULT '',
  status text NOT NULL DEFAULT 'New',
  interest text NOT NULL DEFAULT 'Warm',
  next_follow_up date,
  last_contacted date,
  notes text NOT NULL DEFAULT '',
  student_count integer,
  lab_available boolean,
  courses text NOT NULL DEFAULT '',
  commission numeric(5,2),
  coupon_code text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.follow_ups (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  contact_id uuid NOT NULL REFERENCES public.contacts(id) ON DELETE CASCADE,
  title text NOT NULL,
  due_at timestamptz NOT NULL,
  category text NOT NULL DEFAULT 'General Follow-up',
  method text NOT NULL DEFAULT 'Call',
  notes text NOT NULL DEFAULT '',
  completed boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.activities (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  contact_id uuid REFERENCES public.contacts(id) ON DELETE CASCADE,
  action text NOT NULL,
  detail text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS contacts_workspace_idx ON public.contacts(workspace);
CREATE INDEX IF NOT EXISTS contacts_status_idx ON public.contacts(status);
CREATE INDEX IF NOT EXISTS contacts_next_follow_up_idx ON public.contacts(next_follow_up);
CREATE INDEX IF NOT EXISTS follow_ups_due_at_idx ON public.follow_ups(due_at);
CREATE INDEX IF NOT EXISTS follow_ups_completed_idx ON public.follow_ups(completed);
CREATE INDEX IF NOT EXISTS activities_created_at_idx ON public.activities(created_at DESC);

ALTER TABLE public.contacts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.follow_ups ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.activities ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE, DELETE ON public.contacts TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.follow_ups TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.activities TO anon, authenticated;

DROP POLICY IF EXISTS "Shared workspace can read contacts" ON public.contacts;
CREATE POLICY "Shared workspace can read contacts" ON public.contacts FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "Shared workspace can add contacts" ON public.contacts;
CREATE POLICY "Shared workspace can add contacts" ON public.contacts FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "Shared workspace can update contacts" ON public.contacts;
CREATE POLICY "Shared workspace can update contacts" ON public.contacts FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "Shared workspace can delete contacts" ON public.contacts;
CREATE POLICY "Shared workspace can delete contacts" ON public.contacts FOR DELETE TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "Shared workspace can read follow ups" ON public.follow_ups;
CREATE POLICY "Shared workspace can read follow ups" ON public.follow_ups FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "Shared workspace can add follow ups" ON public.follow_ups;
CREATE POLICY "Shared workspace can add follow ups" ON public.follow_ups FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "Shared workspace can update follow ups" ON public.follow_ups;
CREATE POLICY "Shared workspace can update follow ups" ON public.follow_ups FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "Shared workspace can delete follow ups" ON public.follow_ups;
CREATE POLICY "Shared workspace can delete follow ups" ON public.follow_ups FOR DELETE TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "Shared workspace can read activities" ON public.activities;
CREATE POLICY "Shared workspace can read activities" ON public.activities FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "Shared workspace can add activities" ON public.activities;
CREATE POLICY "Shared workspace can add activities" ON public.activities FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "Shared workspace can update activities" ON public.activities;
CREATE POLICY "Shared workspace can update activities" ON public.activities FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "Shared workspace can delete activities" ON public.activities;
CREATE POLICY "Shared workspace can delete activities" ON public.activities FOR DELETE TO anon, authenticated USING (true);

INSERT INTO public.contacts (id, workspace, name, company, phone, whatsapp, email, city, service, status, interest, next_follow_up, last_contacted, notes, student_count, lab_available, courses, commission, coupon_code)
VALUES
  ('3c4f4f1b-ef45-4e75-9b47-0b20b7b6f201', 'nextgen', 'Aarav Mehta', 'Orbit Foods', '+91 98765 43210', '+91 98765 43210', 'aarav@orbitfoods.in', 'Mumbai', 'E-commerce Website', 'Interested', 'Hot', CURRENT_DATE, CURRENT_DATE - 2, 'Wants a faster storefront before the festive season.', NULL, NULL, '', NULL, ''),
  ('3c4f4f1b-ef45-4e75-9b47-0b20b7b6f202', 'upskills', 'Neha Kapoor', 'BrightPath Academy', '+91 98201 77882', '+91 98201 77882', 'neha@brightpath.edu', 'Pune', 'Web Development + Digital Skills', 'Proposal Sent', 'Hot', CURRENT_DATE + 1, CURRENT_DATE - 1, 'Reviewing the proposal with the institute board.', 850, true, 'Web Development, Excel, Digital Marketing', 12.5, 'BRIGHTPATH'),
  ('3c4f4f1b-ef45-4e75-9b47-0b20b7b6f203', 'nextgen', 'Rohan Desai', 'Northstar Studio', '+91 99887 22110', '+91 99887 22110', 'rohan@northstar.design', 'Bengaluru', 'Business Website', 'Contacted', 'Warm', CURRENT_DATE + 3, CURRENT_DATE - 4, 'Initial conversation completed. Send portfolio examples.', NULL, NULL, '', NULL, ''),
  ('3c4f4f1b-ef45-4e75-9b47-0b20b7b6f204', 'upskills', 'Vikram Singh', 'Apex Coaching', '+91 99110 44556', '+91 99110 44556', 'vikram@apexcoaching.in', 'Delhi', 'Coding and Career Readiness', 'Meeting Scheduled', 'Warm', CURRENT_DATE + 2, CURRENT_DATE, 'Meeting with the director and placement coordinator.', 420, true, 'Python, Web Development', 10, 'APEX10'),
  ('3c4f4f1b-ef45-4e75-9b47-0b20b7b6f205', 'nextgen', 'Sara Fernandes', 'The Green Table', '+91 97655 10990', '+91 97655 10990', 'sara@greentable.co', 'Goa', 'Portfolio Website', 'New', 'Cool', CURRENT_DATE + 5, NULL, 'New enquiry from Instagram.', NULL, NULL, '', NULL, '')
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.follow_ups (contact_id, title, due_at, category, method, notes)
VALUES
  ('3c4f4f1b-ef45-4e75-9b47-0b20b7b6f201', 'Share storefront proposal', CURRENT_DATE + TIME '11:00', 'Pricing Discussion', 'WhatsApp', 'Include the festive campaign timeline.'),
  ('3c4f4f1b-ef45-4e75-9b47-0b20b7b6f202', 'Proposal review with BrightPath', CURRENT_DATE + 1 + TIME '15:30', 'Proposal Follow-up', 'WhatsApp', 'Ask for board feedback and next steps.'),
  ('3c4f4f1b-ef45-4e75-9b47-0b20b7b6f203', 'Send portfolio examples', CURRENT_DATE + 3 + TIME '10:00', 'Second Contact', 'Email', 'Send two relevant agency projects.'),
  ('3c4f4f1b-ef45-4e75-9b47-0b20b7b6f204', 'Apex partnership meeting', CURRENT_DATE + 2 + TIME '12:00', 'Meeting Follow-up', 'Call', 'Confirm meeting attendees.'),
  ('3c4f4f1b-ef45-4e75-9b47-0b20b7b6f205', 'First call with The Green Table', CURRENT_DATE - 1 + TIME '16:00', 'First Contact', 'Call', 'Review their new brand direction.')
ON CONFLICT DO NOTHING;

INSERT INTO public.activities (contact_id, action, detail, created_at)
VALUES
  ('3c4f4f1b-ef45-4e75-9b47-0b20b7b6f201', 'Contact added', 'Added to NextGen Web Services', now() - interval '2 days'),
  ('3c4f4f1b-ef45-4e75-9b47-0b20b7b6f201', 'Status changed', 'Moved to Interested', now() - interval '1 day'),
  ('3c4f4f1b-ef45-4e75-9b47-0b20b7b6f202', 'Proposal sent', 'Partnership proposal shared with BrightPath Academy', now() - interval '1 day'),
  ('3c4f4f1b-ef45-4e75-9b47-0b20b7b6f204', 'Meeting scheduled', 'Partnership discussion scheduled', now() - interval '4 hours');