/*
# Create NextGen Desk meetings

1. New Tables
- `meetings` stores scheduled client and coaching appointments linked to an existing contact.
- `meetings.id` is the durable appointment identifier.
- `meetings.contact_id` links the appointment to a contact and removes the appointment when that contact is intentionally deleted.
- `meetings.title` stores the purpose of the appointment.
- `meetings.scheduled_at` stores the appointment date and time.
- `meetings.duration_minutes` stores the planned length.
- `meetings.meeting_type` stores the format such as client call, discovery, review, or coaching partnership.
- `meetings.status` stores Scheduled, Completed, or Cancelled.
- `meetings.agenda` stores preparation points.
- `meetings.minutes` stores the meeting notes and outcome after the appointment.
- `meetings.created_at` stores when the appointment was added.

2. Security
- Row level security is enabled on `meetings`.
- This is a shared single-tenant internal workspace without database authentication, so anon and authenticated roles receive explicit CRUD access.
- A foreign key keeps every appointment connected to a valid contact.

3. Important Notes
- Upcoming meetings are intentionally stored separately from follow-ups so meeting minutes and status can be tracked without overloading follow-up records.
- The application will show upcoming meetings in the follow-up manager, creating one shared daily action view without requiring an external calendar connection.
*/

CREATE TABLE IF NOT EXISTS public.meetings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  contact_id uuid NOT NULL REFERENCES public.contacts(id) ON DELETE CASCADE,
  title text NOT NULL,
  scheduled_at timestamptz NOT NULL,
  duration_minutes integer NOT NULL DEFAULT 30 CHECK (duration_minutes > 0),
  meeting_type text NOT NULL DEFAULT 'Client call',
  status text NOT NULL DEFAULT 'Scheduled' CHECK (status IN ('Scheduled', 'Completed', 'Cancelled')),
  agenda text NOT NULL DEFAULT '',
  minutes text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS meetings_contact_id_idx ON public.meetings(contact_id);
CREATE INDEX IF NOT EXISTS meetings_scheduled_at_idx ON public.meetings(scheduled_at);
CREATE INDEX IF NOT EXISTS meetings_status_idx ON public.meetings(status);

ALTER TABLE public.meetings ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE, DELETE ON public.meetings TO anon, authenticated;

DROP POLICY IF EXISTS "Shared workspace can read meetings" ON public.meetings;
CREATE POLICY "Shared workspace can read meetings" ON public.meetings FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "Shared workspace can add meetings" ON public.meetings;
CREATE POLICY "Shared workspace can add meetings" ON public.meetings FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "Shared workspace can update meetings" ON public.meetings;
CREATE POLICY "Shared workspace can update meetings" ON public.meetings FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "Shared workspace can delete meetings" ON public.meetings;
CREATE POLICY "Shared workspace can delete meetings" ON public.meetings FOR DELETE TO anon, authenticated USING (true);

INSERT INTO public.meetings (contact_id, title, scheduled_at, duration_minutes, meeting_type, status, agenda, minutes)
SELECT id, 'Discovery call', CURRENT_DATE + TIME '14:30', 45, 'Discovery call', 'Scheduled', 'Understand the current website, audience, and launch goals.', ''
FROM public.contacts
WHERE company = 'Orbit Foods'
  AND NOT EXISTS (SELECT 1 FROM public.meetings WHERE title = 'Discovery call' AND contact_id = public.contacts.id);

INSERT INTO public.meetings (contact_id, title, scheduled_at, duration_minutes, meeting_type, status, agenda, minutes)
SELECT id, 'Partnership discussion', CURRENT_DATE + 2 + TIME '12:00', 60, 'Coaching partnership', 'Scheduled', 'Discuss student rollout, courses, and commission structure.', ''
FROM public.contacts
WHERE company = 'Apex Coaching'
  AND NOT EXISTS (SELECT 1 FROM public.meetings WHERE title = 'Partnership discussion' AND contact_id = public.contacts.id);