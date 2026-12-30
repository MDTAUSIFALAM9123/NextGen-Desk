/*
# Add message templates and project reporting data

1. New Tables
- `message_templates` stores reusable WhatsApp copy for NextGen, UpSkills, or both workspaces.
- `message_templates.id` is the template identifier.
- `message_templates.workspace` identifies the business the template belongs to, or `shared` when it applies to both.
- `message_templates.category` groups templates such as introduction, follow-up, proposal, or coaching.
- `message_templates.name` stores the short template title shown in the library.
- `message_templates.body` stores editable message text with optional placeholders such as `{{name}}` and `{{company}}`.
- `message_templates.active` controls whether a template is available to the team.
- `message_templates.created_at` and `updated_at` store template history timestamps.
- `projects` stores converted client work and the monetary values used in reporting.
- `projects.id` is the project identifier.
- `projects.contact_id` links the project to a contact.
- `projects.workspace` identifies the business workspace.
- `projects.project_name`, `service_type`, and `project_status` describe the work.
- `projects.quoted_amount`, `final_amount`, `advance_payment`, and `remaining_amount` store the commercial values.
- `projects.start_date`, `delivery_date`, and `notes` store delivery context.
- `projects.created_at` stores when the project was added.

2. Security
- Row level security is enabled on both tables.
- This is a shared single-tenant internal workspace without database authentication, so anon and authenticated roles receive explicit CRUD access.
- Projects use a foreign key to preserve the relationship with contacts.

3. Important Notes
- Template bodies remain editable before sending; the app only opens the WhatsApp chat or copies the message and does not claim automatic delivery.
- Revenue charts use final project amounts and project status, while pipeline charts continue to use the existing contacts table.
*/

CREATE TABLE IF NOT EXISTS public.message_templates (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace text NOT NULL DEFAULT 'shared' CHECK (workspace IN ('nextgen', 'upskills', 'shared')),
  category text NOT NULL DEFAULT 'General',
  name text NOT NULL,
  body text NOT NULL,
  active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.projects (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  contact_id uuid NOT NULL REFERENCES public.contacts(id) ON DELETE CASCADE,
  workspace text NOT NULL CHECK (workspace IN ('nextgen', 'upskills')),
  project_name text NOT NULL,
  service_type text NOT NULL DEFAULT '',
  quoted_amount numeric(12,2) NOT NULL DEFAULT 0 CHECK (quoted_amount >= 0),
  final_amount numeric(12,2) NOT NULL DEFAULT 0 CHECK (final_amount >= 0),
  advance_payment numeric(12,2) NOT NULL DEFAULT 0 CHECK (advance_payment >= 0),
  remaining_amount numeric(12,2) NOT NULL DEFAULT 0 CHECK (remaining_amount >= 0),
  project_status text NOT NULL DEFAULT 'Pending' CHECK (project_status IN ('Pending', 'Agreement', 'Development', 'Testing', 'Completed', 'Maintenance')),
  start_date date,
  delivery_date date,
  notes text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS message_templates_workspace_idx ON public.message_templates(workspace);
CREATE INDEX IF NOT EXISTS message_templates_active_idx ON public.message_templates(active);
CREATE INDEX IF NOT EXISTS projects_workspace_idx ON public.projects(workspace);
CREATE INDEX IF NOT EXISTS projects_status_idx ON public.projects(project_status);
CREATE INDEX IF NOT EXISTS projects_created_at_idx ON public.projects(created_at DESC);

ALTER TABLE public.message_templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE, DELETE ON public.message_templates TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.projects TO anon, authenticated;

DROP POLICY IF EXISTS "Shared workspace can read message templates" ON public.message_templates;
CREATE POLICY "Shared workspace can read message templates" ON public.message_templates FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "Shared workspace can add message templates" ON public.message_templates;
CREATE POLICY "Shared workspace can add message templates" ON public.message_templates FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "Shared workspace can update message templates" ON public.message_templates;
CREATE POLICY "Shared workspace can update message templates" ON public.message_templates FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "Shared workspace can delete message templates" ON public.message_templates;
CREATE POLICY "Shared workspace can delete message templates" ON public.message_templates FOR DELETE TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "Shared workspace can read projects" ON public.projects;
CREATE POLICY "Shared workspace can read projects" ON public.projects FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "Shared workspace can add projects" ON public.projects;
CREATE POLICY "Shared workspace can add projects" ON public.projects FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "Shared workspace can update projects" ON public.projects;
CREATE POLICY "Shared workspace can update projects" ON public.projects FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "Shared workspace can delete projects" ON public.projects;
CREATE POLICY "Shared workspace can delete projects" ON public.projects FOR DELETE TO anon, authenticated USING (true);

INSERT INTO public.message_templates (workspace, category, name, body)
SELECT 'nextgen', 'First introduction', 'New enquiry introduction', 'Hi {{name}}, this is Warren from NextGen Web Services. Thanks for reaching out about {{company}}. I would love to understand what you are looking to build and share a few ideas. Would you be free for a quick call this week?'
WHERE NOT EXISTS (SELECT 1 FROM public.message_templates WHERE name = 'New enquiry introduction');

INSERT INTO public.message_templates (workspace, category, name, body)
SELECT 'nextgen', 'Follow-up', 'Proposal follow-up', 'Hi {{name}}, just checking in on the proposal for {{company}}. Happy to answer any questions or adjust the scope if helpful. Is there a good time to connect today?'
WHERE NOT EXISTS (SELECT 1 FROM public.message_templates WHERE name = 'Proposal follow-up');

INSERT INTO public.message_templates (workspace, category, name, body)
SELECT 'upskills', 'Coaching collaboration', 'Partnership introduction', 'Hello {{name}}, Warren here from UpSkills. We work with coaching institutes like {{company}} to bring practical digital and career-focused courses to students. Could we schedule a short discussion about a possible collaboration?'
WHERE NOT EXISTS (SELECT 1 FROM public.message_templates WHERE name = 'Partnership introduction');

INSERT INTO public.message_templates (workspace, category, name, body)
SELECT 'upskills', 'Admission follow-up', 'Student admission follow-up', 'Hi {{name}}, following up on the UpSkills admission discussion for {{company}}. We can share the course details, schedule, and next steps whenever you are ready.'
WHERE NOT EXISTS (SELECT 1 FROM public.message_templates WHERE name = 'Student admission follow-up');

INSERT INTO public.message_templates (workspace, category, name, body)
SELECT 'shared', 'Meeting', 'Meeting confirmation', 'Hi {{name}}, confirming our meeting about {{company}}. Looking forward to speaking with you and understanding the next steps. Please let me know if anything changes.'
WHERE NOT EXISTS (SELECT 1 FROM public.message_templates WHERE name = 'Meeting confirmation');

INSERT INTO public.projects (contact_id, workspace, project_name, service_type, quoted_amount, final_amount, advance_payment, remaining_amount, project_status, start_date, notes)
SELECT id, 'nextgen', 'Orbit Foods storefront', 'E-commerce Website', 145000, 125000, 50000, 75000, 'Development', CURRENT_DATE - 14, 'Festive storefront project in development.'
FROM public.contacts
WHERE company = 'Orbit Foods'
  AND NOT EXISTS (SELECT 1 FROM public.projects WHERE project_name = 'Orbit Foods storefront');

INSERT INTO public.projects (contact_id, workspace, project_name, service_type, quoted_amount, final_amount, advance_payment, remaining_amount, project_status, start_date, notes)
SELECT id, 'nextgen', 'Northstar brand site', 'Business Website', 85000, 0, 0, 0, 'Pending', NULL, 'Awaiting final scope confirmation.'
FROM public.contacts
WHERE company = 'Northstar Studio'
  AND NOT EXISTS (SELECT 1 FROM public.projects WHERE project_name = 'Northstar brand site');