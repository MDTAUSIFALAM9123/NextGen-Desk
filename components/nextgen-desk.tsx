"use client";

import { useEffect, useMemo, useState } from "react";
import type { LucideIcon } from "lucide-react";
import {
  Activity,
  ArrowUpRight,
  BarChart3,
  Bell,
  BriefcaseBusiness,
  Building2,
  CalendarDays,
  Check,
  CheckCircle2,
  ChevronDown,
  CircleAlert,
  Clock3,
  Copy,
  FileText,
  Filter,
  GraduationCap,
  Handshake,
  LayoutDashboard,
  ListTodo,
  LoaderCircle,
  LogOut,
  Mail,
  MapPin,
  MessageSquareText,
  Menu,
  MessageCircle,
  MoreHorizontal,
  NotebookPen,
  PanelLeft,
  Pencil,
  Phone,
  Plus,
  Search,
  Send,
  Settings,
  SlidersHorizontal,
  Sparkles,
  Trash2,
  UserRoundPlus,
  UsersRound,
  X,
} from "lucide-react";
import { getSupabaseClient } from "@/lib/supabase-client";
import { SESSION_KEY, STATIC_CREDENTIALS } from "@/lib/static-auth";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

type Workspace = "nextgen" | "upskills";
type WorkspaceFilter = "all" | Workspace;
type View =
  | "dashboard"
  | "contacts"
  | "follow-ups"
  | "meetings"
  | "templates"
  | "reports"
  | "activity"
  | "settings"
  | "nextgen"
  | "upskills";
type Drawer =
  | "contact"
  | "detail"
  | "follow-up"
  | "meeting"
  | "template-use"
  | "template-edit"
  | null;

type Contact = {
  id: string;
  workspace: Workspace;
  name: string;
  company: string;
  phone: string;
  whatsapp: string;
  email: string;
  city: string;
  address: string;
  service: string;
  status: string;
  interest: string;
  next_follow_up: string | null;
  last_contacted: string | null;
  notes: string;
  student_count: number | null;
  lab_available: boolean | null;
  courses: string;
  commission: number | null;
  coupon_code: string;
  created_at: string;
};

type FollowUp = {
  id: string;
  contact_id: string;
  title: string;
  due_at: string;
  category: string;
  method: string;
  notes: string;
  completed: boolean;
  created_at: string;
};

type Meeting = {
  id: string;
  contact_id: string;
  title: string;
  scheduled_at: string;
  duration_minutes: number;
  meeting_type: string;
  status: "Scheduled" | "Completed" | "Cancelled";
  agenda: string;
  minutes: string;
  created_at: string;
};

type ActivityItem = {
  id: string;
  contact_id: string | null;
  action: string;
  detail: string;
  created_at: string;
};

type MessageTemplate = {
  id: string;
  workspace: "nextgen" | "upskills" | "shared";
  category: string;
  name: string;
  body: string;
  active: boolean;
  created_at: string;
  updated_at: string;
};

type Project = {
  id: string;
  contact_id: string;
  workspace: Workspace;
  project_name: string;
  service_type: string;
  quoted_amount: number;
  final_amount: number;
  advance_payment: number;
  remaining_amount: number;
  project_status: string;
  start_date: string | null;
  delivery_date: string | null;
  notes: string;
  created_at: string;
};

type TemplateForm = {
  workspace: MessageTemplate["workspace"];
  category: string;
  name: string;
  body: string;
};

type ContactForm = {
  workspace: Workspace;
  name: string;
  company: string;
  phone: string;
  whatsapp: string;
  email: string;
  city: string;
  address: string;
  service: string;
  status: string;
  interest: string;
  next_follow_up: string;
  notes: string;
  student_count: string;
  lab_available: string;
  courses: string;
  commission: string;
  coupon_code: string;
};

type FollowUpForm = {
  contactId: string;
  title: string;
  dueAt: string;
  category: string;
  method: string;
  notes: string;
};

type MeetingForm = {
  contactId: string;
  title: string;
  scheduledAt: string;
  durationMinutes: string;
  meetingType: string;
  status: Meeting["status"];
  agenda: string;
  minutes: string;
};

type NavItemProps = {
  label: string;
  icon: LucideIcon;
  active: boolean;
  onClick: () => void;
  badge?: string;
};

const navItems: Array<{ label: string; view: View; icon: LucideIcon }> = [
  { label: "Dashboard", view: "dashboard", icon: LayoutDashboard },
  { label: "All contacts", view: "contacts", icon: UsersRound },
  { label: "NextGen Web Services", view: "nextgen", icon: BriefcaseBusiness },
  { label: "UpSkills", view: "upskills", icon: GraduationCap },
  { label: "Follow-ups", view: "follow-ups", icon: ListTodo },
  { label: "Meetings", view: "meetings", icon: CalendarDays },
  { label: "Messages", view: "templates", icon: MessageSquareText },
  { label: "Reports", view: "reports", icon: BarChart3 },
  { label: "Activity history", view: "activity", icon: Activity },
];

const nextGenServices = [
  "Business Website",
  "E-commerce Website",
  "Portfolio Website",
  "School / Coaching Website",
  "Custom Web Application",
  "Website Maintenance",
  "Other",
];

const nextGenStatuses = [
  "New",
  "Contacted",
  "Interested",
  "Not Interested",
  "Follow-up",
  "Meeting Scheduled",
  "Quotation Sent",
  "Negotiation",
  "Converted",
  "Lost",
];
const upSkillsStatuses = [
  "New Coaching",
  "Contacted",
  "Interested",
  "Meeting Scheduled",
  "Proposal Discussed",
  "Proposal Sent",
  "Agreement Pending",
  "Active Partner",
  "Not Interested",
  "Rejected",
];
const interests = ["Hot", "Warm", "Cool"];
const followUpCategories = [
  "First Contact",
  "Second Contact",
  "Pricing Discussion",
  "Meeting Follow-up",
  "Proposal Follow-up",
  "Admission Follow-up",
  "General Follow-up",
];

const emptyContactForm: ContactForm = {
  workspace: "nextgen",
  name: "",
  company: "",
  phone: "",
  whatsapp: "",
  email: "",
  city: "",
  address: "",
  service: "",
  status: "New",
  interest: "Warm",
  next_follow_up: "",
  notes: "",
  student_count: "",
  lab_available: "",
  courses: "",
  commission: "",
  coupon_code: "",
};

const emptyFollowUpForm: FollowUpForm = {
  contactId: "",
  title: "",
  dueAt: "",
  category: "General Follow-up",
  method: "Call",
  notes: "",
};

const emptyMeetingForm: MeetingForm = {
  contactId: "",
  title: "",
  scheduledAt: "",
  durationMinutes: "30",
  meetingType: "Client call",
  status: "Scheduled",
  agenda: "",
  minutes: "",
};

const emptyTemplateForm: TemplateForm = {
  workspace: "shared",
  category: "General",
  name: "",
  body: "",
};

function formatDate(value: string | null): string {
  if (!value) return "—";
  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(`${value}T00:00:00`));
}

function formatDateTime(value: string): string {
  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(value));
}

function isOverdue(value: string, completed: boolean): boolean {
  return !completed && new Date(value).getTime() < Date.now();
}

function initials(name: string): string {
  return name
    .split(" ")
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

function workspaceLabel(workspace: Workspace): string {
  return workspace === "nextgen" ? "NextGen Web Services" : "UpSkills";
}

function statusClass(status: string): string {
  if (["Interested", "Converted", "Active Partner"].includes(status))
    return "badge-success";
  if (["New", "New Coaching"].includes(status)) return "badge-neutral";
  if (
    [
      "Meeting Scheduled",
      "Proposal Sent",
      "Proposal Discussed",
      "Agreement Pending",
    ].includes(status)
  )
    return "badge-warning";
  if (["Not Interested", "Lost", "Rejected"].includes(status))
    return "badge-danger";
  return "badge-purple";
}

function interestClass(interest: string): string {
  if (interest === "Hot") return "interest-hot";
  if (interest === "Cool") return "interest-cool";
  return "interest-warm";
}

function resolveTemplateBody(body: string, contact?: Contact): string {
  return body
    .replaceAll("{{name}}", contact?.name ?? "there")
    .replaceAll("{{company}}", contact?.company ?? "your business");
}

function NavItem({ label, icon: Icon, active, onClick, badge }: NavItemProps) {
  return (
    <button
      onClick={onClick}
      className={`nav-item ${active ? "nav-item-active" : ""}`}
    >
      <Icon size={16} strokeWidth={active ? 2.2 : 1.8} />
      <span>{label}</span>
      {badge ? (
        <span className="ml-auto rounded-full bg-[#f1ecfb] px-2 py-0.5 text-[10px] font-bold text-[#7540cd]">
          {badge}
        </span>
      ) : null}
    </button>
  );
}

function Field({
  label,
  children,
  required = false,
}: {
  label: string;
  children: React.ReactNode;
  required?: boolean;
}) {
  return (
    <label className="block space-y-1.5">
      <span className="field-label">
        {label}
        {required ? <span className="text-[#7540cd]"> *</span> : null}
      </span>
      {children}
    </label>
  );
}

function TextInput({
  value,
  onChange,
  placeholder,
  type = "text",
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  type?: string;
}) {
  return (
    <input
      className="form-input"
      type={type}
      value={value}
      onChange={(event) => onChange(event.target.value)}
      placeholder={placeholder}
    />
  );
}

function LoginScreen({ onLogin }: { onLogin: () => void }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (
      username.trim() === STATIC_CREDENTIALS.username &&
      password === STATIC_CREDENTIALS.password
    ) {
      window.localStorage.setItem(SESSION_KEY, "true");
      onLogin();
      return;
    }
    setError("That username or password is not correct.");
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#f5f6f8] px-5 py-10">
      <div className="grid w-full max-w-[980px] overflow-hidden rounded-[28px] border border-[#e4e5eb] bg-white shadow-[0_24px_80px_rgba(30,25,50,0.10)] lg:grid-cols-[1.05fr_0.95fr]">
        <section className="relative hidden min-h-[620px] overflow-hidden bg-[#1d1930] p-12 text-white lg:flex lg:flex-col lg:justify-between">
          <div className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-[#7540cd] opacity-50 blur-3xl" />
          <div className="absolute -bottom-36 -left-20 h-80 w-80 rounded-full bg-[#a98ade] opacity-20 blur-3xl" />
          <div className="relative">
            <div className="flex items-center gap-3">
              <div className="brand-mark brand-mark-dark">
                <PanelLeft size={18} />
              </div>
              <span className="text-lg font-bold tracking-[-0.03em]">
                NextGen Desk
              </span>
            </div>
            <div className="mt-24 max-w-sm">
              <p className="mb-4 text-xs font-bold uppercase tracking-[0.18em] text-[#cbb8ec]">
                Your daily relationship workspace
              </p>
              <h1 className="text-[42px] font-semibold leading-[1.08] tracking-[-0.05em]">
                Keep every conversation moving forward.
              </h1>
              <p className="mt-6 text-sm leading-7 text-[#c8c4d3]">
                A calmer way to manage agency leads, coaching partnerships, and
                the follow-ups that turn them into wins.
              </p>
            </div>
          </div>
          <div className="relative grid grid-cols-3 gap-3">
            {["Contacts", "Follow-ups", "Partnerships"].map((item, index) => (
              <div
                key={item}
                className="rounded-2xl border border-white/10 bg-white/10 p-4 backdrop-blur-sm"
              >
                <p className="text-xl font-semibold">
                  {["128", "24", "08"][index]}
                </p>
                <p className="mt-1 text-[11px] text-[#c8c4d3]">{item}</p>
              </div>
            ))}
          </div>
        </section>
        <section className="flex min-h-[620px] flex-col justify-center px-7 py-10 sm:px-14">
          <div className="mb-10 lg:hidden">
            <div className="flex items-center gap-3">
              <div className="brand-mark">
                <PanelLeft size={18} />
              </div>
              <span className="text-lg font-bold tracking-[-0.03em]">
                NextGen Desk
              </span>
            </div>
          </div>
          <div className="max-w-sm">
            <div className="mb-8">
              <p className="eyebrow">Internal workspace</p>
              <h2 className="mt-2 text-3xl font-semibold tracking-[-0.04em] text-[#242334]">
                Welcome back
              </h2>
              <p className="mt-2 text-sm leading-6 text-[#777884]">
                Sign in to pick up where your team left off.
              </p>
            </div>
            <form onSubmit={submit} className="space-y-5">
              <Field label="Username" required>
                <TextInput
                  value={username}
                  onChange={setUsername}
                  placeholder="Enter username"
                />
              </Field>
              <Field label="Password" required>
                <TextInput
                  value={password}
                  onChange={setPassword}
                  placeholder="Enter password"
                  type="password"
                />
              </Field>
              {error ? (
                <p className="rounded-xl bg-[#fff0ef] px-3 py-2.5 text-xs font-medium text-[#c13f3b]">
                  {error}
                </p>
              ) : null}
              <button
                type="submit"
                className="primary-button mt-2 w-full justify-center"
              >
                Open workspace <ArrowUpRight size={16} />
              </button>
            </form>
            <p className="mt-7 text-center text-[11px] text-[#92939c]">
              For internal use only · Your activity stays in this workspace
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}

export default function NextgenDesk() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [checkingSession, setCheckingSession] = useState(true);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [view, setView] = useState<View>("dashboard");
  const [workspaceFilter, setWorkspaceFilter] =
    useState<WorkspaceFilter>("all");
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [followUps, setFollowUps] = useState<FollowUp[]>([]);
  const [meetings, setMeetings] = useState<Meeting[]>([]);
  const [templates, setTemplates] = useState<MessageTemplate[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [activities, setActivities] = useState<ActivityItem[]>([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All statuses");
  const [interestFilter, setInterestFilter] = useState("All interest");
  const [drawer, setDrawer] = useState<Drawer>(null);
  const [selectedContact, setSelectedContact] = useState<Contact | null>(null);
  const [editingContact, setEditingContact] = useState<Contact | null>(null);
  const [contactForm, setContactForm] = useState<ContactForm>(emptyContactForm);
  const [followUpForm, setFollowUpForm] =
    useState<FollowUpForm>(emptyFollowUpForm);
  const [meetingForm, setMeetingForm] = useState<MeetingForm>(emptyMeetingForm);
  const [editingMeeting, setEditingMeeting] = useState<Meeting | null>(null);
  const [templateForm, setTemplateForm] =
    useState<TemplateForm>(emptyTemplateForm);
  const [editingTemplate, setEditingTemplate] =
    useState<MessageTemplate | null>(null);
  const [selectedTemplate, setSelectedTemplate] =
    useState<MessageTemplate | null>(null);
  const [templateBody, setTemplateBody] = useState("");
  const [templateContactId, setTemplateContactId] = useState("");
  const [templateCategory, setTemplateCategory] = useState("All categories");
  const [noteText, setNoteText] = useState("");
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);
  const [copied, setCopied] = useState(false);

  const supabase = getSupabaseClient();

  useEffect(() => {
    const session = window.localStorage.getItem(SESSION_KEY);
    setIsLoggedIn(session === "true");
    setCheckingSession(false);
  }, []);

  useEffect(() => {
    if (isLoggedIn) void loadData();
  }, [isLoggedIn]);

  useEffect(() => {
    if (!notice) return;
    const timeout = window.setTimeout(() => setNotice(null), 3600);
    return () => window.clearTimeout(timeout);
  }, [notice]);

  async function loadData() {
    if (!supabase) {
      setNotice({
        type: "error",
        text: "The workspace could not connect to its data store.",
      });
      return;
    }
    setLoading(true);
    const [
      contactsResult,
      followUpsResult,
      meetingsResult,
      templatesResult,
      projectsResult,
      activitiesResult,
    ] = await Promise.all([
      supabase
        .from("contacts")
        .select("*")
        .order("created_at", { ascending: false }),
      supabase
        .from("follow_ups")
        .select("*")
        .order("due_at", { ascending: true }),
      supabase
        .from("meetings")
        .select("*")
        .order("scheduled_at", { ascending: true }),
      supabase
        .from("message_templates")
        .select("*")
        .eq("active", true)
        .order("updated_at", { ascending: false }),
      supabase
        .from("projects")
        .select("*")
        .order("created_at", { ascending: false }),
      supabase
        .from("activities")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(30),
    ]);
    if (
      contactsResult.error ||
      followUpsResult.error ||
      meetingsResult.error ||
      templatesResult.error ||
      projectsResult.error ||
      activitiesResult.error
    ) {
      setNotice({
        type: "error",
        text: "We could not load the workspace data. Please try again.",
      });
      setLoading(false);
      return;
    }
    setContacts((contactsResult.data ?? []) as Contact[]);
    setFollowUps((followUpsResult.data ?? []) as FollowUp[]);
    setMeetings((meetingsResult.data ?? []) as Meeting[]);
    setTemplates((templatesResult.data ?? []) as MessageTemplate[]);
    setProjects((projectsResult.data ?? []) as Project[]);
    setActivities((activitiesResult.data ?? []) as ActivityItem[]);
    setLoading(false);
  }

  function setViewAndClose(nextView: View) {
    setView(nextView);
    setMobileNavOpen(false);
    setDrawer(null);
  }

  function openNewContact(
    workspace: Workspace = view === "upskills" ? "upskills" : "nextgen",
  ) {
    setEditingContact(null);
    setContactForm({
      ...emptyContactForm,
      workspace,
      status: workspace === "upskills" ? "New Coaching" : "New",
    });
    setDrawer("contact");
  }

  function openEditContact(contact: Contact) {
    setEditingContact(contact);
    setSelectedContact(contact);
    setContactForm({
      workspace: contact.workspace,
      name: contact.name,
      company: contact.company,
      phone: contact.phone,
      whatsapp: contact.whatsapp,
      email: contact.email,
      city: contact.city,
      address: contact.address,
      service: contact.service,
      status: contact.status,
      interest: contact.interest,
      next_follow_up: contact.next_follow_up ?? "",
      notes: contact.notes,
      student_count: contact.student_count?.toString() ?? "",
      lab_available:
        contact.lab_available === null
          ? ""
          : contact.lab_available
            ? "yes"
            : "no",
      courses: contact.courses,
      commission: contact.commission?.toString() ?? "",
      coupon_code: contact.coupon_code,
    });
    setDrawer("contact");
  }

  function openDetails(contact: Contact) {
    setSelectedContact(contact);
    setNoteText("");
    setDrawer("detail");
  }

  function updateContactForm<K extends keyof ContactForm>(
    key: K,
    value: ContactForm[K],
  ) {
    if (key === "workspace") {
      setContactForm((current) => ({
        ...current,
        workspace: value as Workspace,
        status: value === "upskills" ? "New Coaching" : "New",
      }));
      return;
    }
    setContactForm((current) => ({ ...current, [key]: value }));
  }

  function updateFollowUpForm<K extends keyof FollowUpForm>(
    key: K,
    value: FollowUpForm[K],
  ) {
    setFollowUpForm((current) => ({ ...current, [key]: value }));
  }

  function updateMeetingForm<K extends keyof MeetingForm>(
    key: K,
    value: MeetingForm[K],
  ) {
    setMeetingForm((current) => ({ ...current, [key]: value }));
  }

  function openMeeting(contact?: Contact) {
    const defaultDate = new Date(Date.now() + 86400000);
    defaultDate.setHours(11, 0, 0, 0);
    setEditingMeeting(null);
    setMeetingForm({
      ...emptyMeetingForm,
      contactId: contact?.id ?? contacts[0]?.id ?? "",
      scheduledAt: toDateTimeLocal(defaultDate),
    });
    setDrawer("meeting");
  }

  function editMeeting(meeting: Meeting) {
    setEditingMeeting(meeting);
    setMeetingForm({
      contactId: meeting.contact_id,
      title: meeting.title,
      scheduledAt: toDateTimeLocal(new Date(meeting.scheduled_at)),
      durationMinutes: meeting.duration_minutes.toString(),
      meetingType: meeting.meeting_type,
      status: meeting.status,
      agenda: meeting.agenda,
      minutes: meeting.minutes,
    });
    setDrawer("meeting");
  }

  async function saveMeeting(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!supabase)
      return setNotice({
        type: "error",
        text: "The workspace could not connect to its data store.",
      });
    if (
      !meetingForm.contactId ||
      !meetingForm.title.trim() ||
      !meetingForm.scheduledAt
    )
      return setNotice({
        type: "error",
        text: "Choose a contact, meeting title, and appointment time.",
      });
    setSaving(true);
    const payload = {
      contact_id: meetingForm.contactId,
      title: meetingForm.title.trim(),
      scheduled_at: new Date(meetingForm.scheduledAt).toISOString(),
      duration_minutes: Number(meetingForm.durationMinutes) || 30,
      meeting_type: meetingForm.meetingType,
      status: meetingForm.status,
      agenda: meetingForm.agenda.trim(),
      minutes: meetingForm.minutes.trim(),
    };
    const result = editingMeeting
      ? await supabase
          .from("meetings")
          .update(payload)
          .eq("id", editingMeeting.id)
      : await supabase.from("meetings").insert(payload);
    if (result.error) {
      setNotice({ type: "error", text: "That meeting could not be saved." });
      setSaving(false);
      return;
    }
    const contact = contacts.find((item) => item.id === meetingForm.contactId);
    await supabase.from("activities").insert({
      contact_id: meetingForm.contactId,
      action: editingMeeting ? "Meeting updated" : "Meeting scheduled",
      detail: `${payload.title} with ${contact?.name ?? "contact"}`,
    });
    setNotice({
      type: "success",
      text: editingMeeting ? "Meeting updated." : "Meeting scheduled.",
    });
    setDrawer(null);
    setSaving(false);
    await loadData();
  }

  async function deleteMeeting(meeting: Meeting) {
    if (!supabase || !window.confirm(`Delete ${meeting.title}?`)) return;
    const result = await supabase
      .from("meetings")
      .delete()
      .eq("id", meeting.id);
    if (result.error) {
      setNotice({ type: "error", text: "That meeting could not be deleted." });
      return;
    }
    setNotice({ type: "success", text: "Meeting deleted." });
    setDrawer(null);
    await loadData();
  }

  async function changeMeetingStatus(
    meeting: Meeting,
    status: Meeting["status"],
  ) {
    if (!supabase || status === meeting.status) return;
    const result = await supabase
      .from("meetings")
      .update({ status })
      .eq("id", meeting.id);
    if (result.error) {
      setNotice({
        type: "error",
        text: "Meeting status could not be updated.",
      });
      return;
    }
    await supabase.from("activities").insert({
      contact_id: meeting.contact_id,
      action: "Meeting status changed",
      detail: `${meeting.title} marked ${status.toLowerCase()}`,
    });
    await loadData();
  }

  function updateTemplateForm<K extends keyof TemplateForm>(
    key: K,
    value: TemplateForm[K],
  ) {
    setTemplateForm((current) => ({ ...current, [key]: value }));
  }

  function openTemplateUse(template: MessageTemplate) {
    setSelectedTemplate(template);
    setTemplateContactId(contacts[0]?.id ?? "");
    setTemplateBody(template.body);
    setCopied(false);
    setDrawer("template-use");
  }

  function openTemplateEditor(template?: MessageTemplate) {
    setEditingTemplate(template ?? null);
    setTemplateForm(
      template
        ? {
            workspace: template.workspace,
            category: template.category,
            name: template.name,
            body: template.body,
          }
        : emptyTemplateForm,
    );
    setDrawer("template-edit");
  }

  function getCurrentTemplateMessage(): string {
    const contact = contacts.find((item) => item.id === templateContactId);
    return resolveTemplateBody(templateBody, contact);
  }

  async function copyTemplateMessage() {
    await navigator.clipboard.writeText(getCurrentTemplateMessage());
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  }

  async function sendTemplateMessage() {
    const contact = contacts.find((item) => item.id === templateContactId);
    const number = (contact?.whatsapp || contact?.phone || "").replace(
      /\D/g,
      "",
    );
    if (!number) {
      setNotice({
        type: "error",
        text: "Choose a contact with a phone number first.",
      });
      return;
    }
    const message = getCurrentTemplateMessage();
    if (supabase && contact)
      await supabase.from("activities").insert({
        contact_id: contact.id,
        action: "WhatsApp opened",
        detail: selectedTemplate?.name ?? "Template message",
      });
    window.open(
      `https://wa.me/${number}?text=${encodeURIComponent(message)}`,
      "_blank",
      "noopener,noreferrer",
    );
  }

  async function saveTemplate(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!supabase)
      return setNotice({
        type: "error",
        text: "The workspace could not connect to its data store.",
      });
    if (!templateForm.name.trim() || !templateForm.body.trim())
      return setNotice({
        type: "error",
        text: "Add a template name and message first.",
      });
    setSaving(true);
    const payload = {
      workspace: templateForm.workspace,
      category: templateForm.category.trim() || "General",
      name: templateForm.name.trim(),
      body: templateForm.body.trim(),
      active: true,
      updated_at: new Date().toISOString(),
    };
    const result = editingTemplate
      ? await supabase
          .from("message_templates")
          .update(payload)
          .eq("id", editingTemplate.id)
      : await supabase.from("message_templates").insert(payload);
    if (result.error) {
      setNotice({ type: "error", text: "That template could not be saved." });
      setSaving(false);
      return;
    }
    setNotice({
      type: "success",
      text: editingTemplate ? "Template updated." : "Template added.",
    });
    setDrawer(null);
    setSaving(false);
    await loadData();
  }

  async function deleteTemplate(template: MessageTemplate) {
    if (!supabase || !window.confirm(`Delete ${template.name}?`)) return;
    const result = await supabase
      .from("message_templates")
      .delete()
      .eq("id", template.id);
    if (result.error) {
      setNotice({ type: "error", text: "That template could not be deleted." });
      return;
    }
    setNotice({ type: "success", text: "Template deleted." });
    await loadData();
  }

  async function saveContact(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!supabase)
      return setNotice({
        type: "error",
        text: "The workspace could not connect to its data store.",
      });
    if (!contactForm.name.trim() || !contactForm.company.trim())
      return setNotice({
        type: "error",
        text: "Add a contact name and business name first.",
      });
    setSaving(true);
    const payload = {
      workspace: contactForm.workspace,
      name: contactForm.name.trim(),
      company: contactForm.company.trim(),
      phone: contactForm.phone.trim(),
      whatsapp: contactForm.whatsapp.trim() || contactForm.phone.trim(),
      email: contactForm.email.trim(),
      city: contactForm.city.trim(),
      address: contactForm.address.trim(),
      service: contactForm.service,
      status: contactForm.status,
      interest: contactForm.interest,
      next_follow_up: contactForm.next_follow_up || null,
      last_contacted: editingContact?.last_contacted ?? null,
      notes: contactForm.notes.trim(),
      student_count: contactForm.student_count
        ? Number(contactForm.student_count)
        : null,
      lab_available:
        contactForm.workspace === "upskills" && contactForm.lab_available
          ? contactForm.lab_available === "yes"
          : null,
      courses: contactForm.courses.trim(),
      commission: contactForm.commission
        ? Number(contactForm.commission)
        : null,
      coupon_code: contactForm.coupon_code.trim(),
    };
    const result = editingContact
      ? await supabase
          .from("contacts")
          .update(payload)
          .eq("id", editingContact.id)
      : await supabase.from("contacts").insert(payload);
    if (result.error) {
      setNotice({ type: "error", text: "That contact could not be saved." });
      setSaving(false);
      return;
    }
    const activityDetail = editingContact
      ? `${payload.name} was updated`
      : `${payload.name} was added to ${workspaceLabel(payload.workspace)}`;
    await supabase.from("activities").insert({
      contact_id: editingContact?.id ?? null,
      action: editingContact ? "Contact updated" : "Contact added",
      detail: activityDetail,
    });
    setNotice({
      type: "success",
      text: editingContact ? "Contact updated." : "Contact added.",
    });
    setDrawer(null);
    setSaving(false);
    await loadData();
  }

  async function deleteContact(contact: Contact) {
    if (
      !supabase ||
      !window.confirm(`Delete ${contact.name} and their follow-ups?`)
    )
      return;
    const result = await supabase
      .from("contacts")
      .delete()
      .eq("id", contact.id);
    if (result.error) {
      setNotice({ type: "error", text: "That contact could not be deleted." });
      return;
    }
    setNotice({ type: "success", text: "Contact deleted." });
    setDrawer(null);
    await loadData();
  }

  async function changeStatus(contact: Contact, status: string) {
    if (!supabase || status === contact.status) return;
    const result = await supabase
      .from("contacts")
      .update({ status, last_contacted: new Date().toISOString().slice(0, 10) })
      .eq("id", contact.id);
    if (result.error) {
      setNotice({ type: "error", text: "Status could not be updated." });
      return;
    }
    await supabase.from("activities").insert({
      contact_id: contact.id,
      action: "Status changed",
      detail: `${contact.name} moved to ${status}`,
    });
    setNotice({ type: "success", text: "Status updated." });
    await loadData();
  }

  function openFollowUp(contact?: Contact) {
    const defaultDate = new Date(Date.now() + 86400000);
    defaultDate.setHours(10, 0, 0, 0);
    setFollowUpForm({
      ...emptyFollowUpForm,
      contactId: contact?.id ?? contacts[0]?.id ?? "",
      dueAt: toDateTimeLocal(defaultDate),
    });
    setDrawer("follow-up");
  }

  async function saveFollowUp(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!supabase)
      return setNotice({
        type: "error",
        text: "The workspace could not connect to its data store.",
      });
    if (
      !followUpForm.contactId ||
      !followUpForm.title.trim() ||
      !followUpForm.dueAt
    )
      return setNotice({
        type: "error",
        text: "Choose a contact, title, and date.",
      });
    setSaving(true);
    const result = await supabase.from("follow_ups").insert({
      contact_id: followUpForm.contactId,
      title: followUpForm.title.trim(),
      due_at: new Date(followUpForm.dueAt).toISOString(),
      category: followUpForm.category,
      method: followUpForm.method,
      notes: followUpForm.notes.trim(),
    });
    if (result.error) {
      setNotice({ type: "error", text: "The follow-up could not be saved." });
      setSaving(false);
      return;
    }
    const contact = contacts.find((item) => item.id === followUpForm.contactId);
    await supabase.from("activities").insert({
      contact_id: followUpForm.contactId,
      action: "Follow-up created",
      detail: `${followUpForm.title} for ${contact?.name ?? "contact"}`,
    });
    setNotice({ type: "success", text: "Follow-up scheduled." });
    setDrawer(null);
    setSaving(false);
    await loadData();
  }

  async function toggleFollowUp(followUp: FollowUp) {
    if (!supabase) return;
    const result = await supabase
      .from("follow_ups")
      .update({ completed: !followUp.completed })
      .eq("id", followUp.id);
    if (result.error) {
      setNotice({ type: "error", text: "The follow-up could not be updated." });
      return;
    }
    await supabase.from("activities").insert({
      contact_id: followUp.contact_id,
      action: followUp.completed ? "Follow-up reopened" : "Follow-up completed",
      detail: followUp.title,
    });
    await loadData();
  }

  async function addNote() {
    if (!supabase || !selectedContact || !noteText.trim()) return;
    const result = await supabase.from("activities").insert({
      contact_id: selectedContact.id,
      action: "Note added",
      detail: noteText.trim(),
    });
    if (result.error) {
      setNotice({ type: "error", text: "The note could not be added." });
      return;
    }
    setNoteText("");
    setNotice({ type: "success", text: "Note added to the timeline." });
    await loadData();
  }

  async function copyMessage(contact: Contact) {
    const message = `Hi ${contact.name}, this is NextGen Desk. I wanted to follow up regarding ${contact.service || "our conversation"}. Would you be available for a quick chat this week?`;
    await navigator.clipboard.writeText(message);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  }

  function openWhatsApp(contact: Contact) {
    const number = (contact.whatsapp || contact.phone).replace(/\D/g, "");
    if (number)
      window.open(`https://wa.me/${number}`, "_blank", "noopener,noreferrer");
  }

  const effectiveWorkspace: WorkspaceFilter =
    view === "nextgen"
      ? "nextgen"
      : view === "upskills"
        ? "upskills"
        : workspaceFilter;
  const visibleContacts = useMemo(
    () =>
      contacts.filter((contact) => {
        const matchesWorkspace =
          effectiveWorkspace === "all" ||
          contact.workspace === effectiveWorkspace;
        const term = search.trim().toLowerCase();
        const matchesSearch =
          !term ||
          [contact.name, contact.company, contact.phone, contact.email].some(
            (value) => value.toLowerCase().includes(term),
          );
        const matchesStatus =
          statusFilter === "All statuses" || contact.status === statusFilter;
        const matchesInterest =
          interestFilter === "All interest" ||
          contact.interest === interestFilter;
        return (
          matchesWorkspace && matchesSearch && matchesStatus && matchesInterest
        );
      }),
    [contacts, effectiveWorkspace, search, statusFilter, interestFilter],
  );

  const visibleFollowUps = useMemo(
    () =>
      followUps.filter((followUp) => {
        const contact = contacts.find(
          (item) => item.id === followUp.contact_id,
        );
        return (
          effectiveWorkspace === "all" ||
          contact?.workspace === effectiveWorkspace
        );
      }),
    [followUps, contacts, effectiveWorkspace],
  );

  const visibleMeetings = useMemo(
    () =>
      meetings
        .filter((meeting) => {
          const contact = contacts.find(
            (item) => item.id === meeting.contact_id,
          );
          return (
            effectiveWorkspace === "all" ||
            contact?.workspace === effectiveWorkspace
          );
        })
        .sort(
          (a, b) =>
            new Date(a.scheduled_at).getTime() -
            new Date(b.scheduled_at).getTime(),
        ),
    [meetings, contacts, effectiveWorkspace],
  );

  const upcomingMeetings = visibleMeetings.filter(
    (meeting) => meeting.status === "Scheduled",
  );
  const visibleTemplates = templates.filter(
    (template) =>
      (effectiveWorkspace === "all" ||
        template.workspace === "shared" ||
        template.workspace === effectiveWorkspace) &&
      (templateCategory === "All categories" ||
        template.category === templateCategory),
  );
  const reportProjects = projects.filter(
    (project) =>
      effectiveWorkspace === "all" || project.workspace === effectiveWorkspace,
  );
  const pendingFollowUps = visibleFollowUps
    .filter((followUp) => !followUp.completed)
    .sort(
      (a, b) => new Date(a.due_at).getTime() - new Date(b.due_at).getTime(),
    );
  const todayFollowUps = pendingFollowUps.filter(
    (followUp) =>
      new Date(followUp.due_at).toDateString() === new Date().toDateString(),
  );
  const overdueFollowUps = pendingFollowUps.filter((followUp) =>
    isOverdue(followUp.due_at, followUp.completed),
  );
  const workspaceContacts =
    effectiveWorkspace === "all"
      ? contacts
      : contacts.filter((contact) => contact.workspace === effectiveWorkspace);
  const stats = {
    total: workspaceContacts.length,
    newContacts: workspaceContacts.filter((contact) =>
      ["New", "New Coaching"].includes(contact.status),
    ).length,
    interested: workspaceContacts.filter(
      (contact) =>
        ["Hot", "Interested"].includes(contact.interest) ||
        ["Interested", "Proposal Sent"].includes(contact.status),
    ).length,
    converted: workspaceContacts.filter((contact) =>
      ["Converted", "Active Partner"].includes(contact.status),
    ).length,
  };
  const reportStatuses =
    effectiveWorkspace === "upskills"
      ? upSkillsStatuses
      : effectiveWorkspace === "nextgen"
        ? nextGenStatuses
        : Array.from(
            new Set(workspaceContacts.map((contact) => contact.status)),
          );
  const pipelineData = reportStatuses.map((status) => ({
    name: status,
    value: workspaceContacts.filter((contact) => contact.status === status)
      .length,
  }));
  const completedFollowUps = visibleFollowUps.filter(
    (followUp) => followUp.completed,
  ).length;
  const followUpData = [
    { name: "Completed", value: completedFollowUps },
    { name: "Open", value: visibleFollowUps.length - completedFollowUps },
  ];
  const revenueTotal = reportProjects.reduce(
    (sum, project) => sum + project.final_amount,
    0,
  );
  const collectedTotal = reportProjects.reduce(
    (sum, project) => sum + project.advance_payment,
    0,
  );
  const outstandingTotal = reportProjects.reduce(
    (sum, project) => sum + project.remaining_amount,
    0,
  );
  const revenueData = Array.from({ length: 6 }, (_, index) => {
    const date = new Date();
    date.setDate(1);
    date.setMonth(date.getMonth() - (5 - index));
    const month = date.toISOString().slice(0, 7);
    return {
      name: new Intl.DateTimeFormat("en-IN", { month: "short" }).format(date),
      revenue: reportProjects
        .filter((project) => project.created_at.slice(0, 7) === month)
        .reduce((sum, project) => sum + project.final_amount, 0),
    };
  });

  const title =
    view === "dashboard"
      ? "Good morning, Members"
      : view === "contacts"
        ? "All contacts"
        : view === "nextgen"
          ? "NextGen Web Services"
          : view === "upskills"
            ? "UpSkills partnerships"
            : view === "follow-ups"
              ? "Follow-ups"
              : view === "meetings"
                ? "Meetings"
                : view === "templates"
                  ? "Message templates"
                  : view === "reports"
                    ? "Reports"
                    : view === "activity"
                      ? "Activity history"
                      : "Workspace settings";
  const subtitle =
    view === "dashboard"
      ? "Here is what needs your attention today."
      : view === "contacts"
        ? `${visibleContacts.length} contacts across your business workspaces`
        : view === "nextgen"
          ? "Website leads, enquiries, and client projects"
          : view === "upskills"
            ? "Coaching institutes and collaboration opportunities"
            : view === "follow-ups"
              ? "Keep every conversation moving with a clear next step."
              : view === "meetings"
                ? "Schedule calls, capture minutes, and keep appointments close to the next step."
                : view === "templates"
                  ? "Use a strong starting point, personalize it, and open WhatsApp in one click."
                  : view === "reports"
                    ? "See pipeline health, follow-up discipline, and commercial momentum at a glance."
                    : view === "activity"
                      ? "A running record of the work happening across your workspace."
                      : "Manage the basics of your internal workspace.";

  if (checkingSession)
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f5f6f8]">
        <LoaderCircle className="animate-spin text-[#7540cd]" />
      </div>
    );
  if (!isLoggedIn) return <LoginScreen onLogin={() => setIsLoggedIn(true)} />;

  return (
    <div className="min-h-screen bg-[#f5f6f8] text-[#282936]">
      {mobileNavOpen ? (
        <button
          aria-label="Close navigation"
          className="fixed inset-0 z-30 bg-[#1d1930]/30 lg:hidden"
          onClick={() => setMobileNavOpen(false)}
        />
      ) : null}
      <aside
        className={`sidebar-scroll fixed inset-y-0 left-0 z-40 flex w-[246px] flex-col overflow-y-auto border-r border-[#e6e7eb] bg-white px-3 py-5 transition-transform duration-200 lg:translate-x-0 ${mobileNavOpen ? "translate-x-0" : "-translate-x-full"}`}
      >
        <div className="flex items-center gap-3 px-3 pb-8">
          <div className="brand-mark">
            <PanelLeft size={17} />
          </div>
          <span className="text-[17px] font-bold tracking-[-0.04em] text-[#242334]">
            NextGen Desk
          </span>
        </div>
        <div className="mb-7 px-2">
          <p className="eyebrow mb-2">Workspace</p>
          <button
            className="workspace-switcher"
            onClick={() =>
              setWorkspaceFilter(
                workspaceFilter === "all"
                  ? "nextgen"
                  : workspaceFilter === "nextgen"
                    ? "upskills"
                    : "all",
              )
            }
          >
            <span
              className={`workspace-dot ${workspaceFilter === "upskills" ? "workspace-dot-green" : ""}`}
            />
            <span className="truncate">
              {workspaceFilter === "all"
                ? "All businesses"
                : workspaceFilter === "nextgen"
                  ? "NextGen Web Services"
                  : "UpSkills"}
            </span>
            <ChevronDown className="ml-auto text-[#9a9ba4]" size={14} />
          </button>
        </div>
        <nav className="space-y-1">
          {navItems.map((item) => (
            <NavItem
              key={item.view}
              label={item.label}
              icon={item.icon}
              active={view === item.view}
              onClick={() => setViewAndClose(item.view)}
              badge={
                item.view === "follow-ups" && overdueFollowUps.length
                  ? `${overdueFollowUps.length}`
                  : undefined
              }
            />
          ))}
        </nav>
        <div className="my-6 border-t border-[#eef0f3]" />
        <p className="px-3 pb-2 text-[10px] font-bold uppercase tracking-[0.16em] text-[#a2a3ad]">
          Quick views
        </p>
        <nav className="space-y-1">
          <NavItem
            label="Settings"
            icon={Settings}
            active={view === "settings"}
            onClick={() => setViewAndClose("settings")}
          />
        </nav>
        <div className="mt-auto pt-8">
          <button
            className="sidebar-profile mt-3"
            onClick={() => {
              window.localStorage.removeItem(SESSION_KEY);
              setIsLoggedIn(false);
            }}
          >
            <span className="avatar avatar-purple">W</span>
            <span className="min-w-0 text-left">
              <span className="block truncate text-xs font-semibold text-[#3d3d49]">
                Warren
              </span>
              <span className="block text-[10px] text-[#9697a0]">
                Workspace owner
              </span>
            </span>
            <LogOut size={14} className="ml-auto text-red-400" />
          </button>
        </div>
      </aside>

      <main className="min-h-screen lg:pl-[246px]">
        <header className="sticky top-0 z-20 border-b border-[#e7e8ec] bg-[#f5f6f8]/95 px-4 py-3 backdrop-blur-md sm:px-7 lg:px-9">
          <div className="flex items-center gap-3">
            <button
              className="icon-button lg:hidden"
              onClick={() => setMobileNavOpen(true)}
              aria-label="Open navigation"
            >
              <Menu size={18} />
            </button>
            <div className="search-box hidden max-w-[560px] flex-1 sm:flex">
              <Search size={15} className="text-[#a3a5ad]" />
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search contacts, companies..."
              />
              <span className="search-shortcut">⌘ K</span>
            </div>
            <div className="ml-auto flex items-center gap-2">
              <button className="icon-button" aria-label="Notifications">
                <Bell size={16} />
                <span className="notification-dot" />
              </button>
              <div className="profile-pill">
                <span className="avatar avatar-purple">W</span>
                <span className="hidden text-xs font-semibold text-[#4b4b57] sm:block">
                  Warren
                </span>
                <ChevronDown size={13} className="text-[#92939d]" />
              </div>
            </div>
          </div>
          <div className="mt-3 flex sm:hidden">
            <div className="search-box w-full">
              <Search size={15} className="text-[#a3a5ad]" />
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search contacts..."
              />
            </div>
          </div>
        </header>

        <div className="content-scroll mx-auto max-w-[1480px] px-4 py-7 sm:px-7 lg:px-9">
          <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <div className="mb-2 flex items-center gap-2 text-xs text-[#8a8c97]">
                <span>Workspace</span>
                <span>/</span>
                <span className="text-[#5f606b]">
                  {view === "dashboard" ? "Overview" : title}
                </span>
              </div>
              <h1 className="page-title">{title}</h1>
              <p className="mt-1.5 text-sm text-[#878994]">{subtitle}</p>
            </div>
            <div className="flex items-center gap-2">
              <button
                className="secondary-button hidden sm:flex"
                onClick={() => setViewAndClose("follow-ups")}
              >
                <CalendarDays size={15} /> View follow-ups
              </button>
              <button
                className="primary-button"
                onClick={() => openNewContact()}
              >
                <Plus size={16} strokeWidth={2.5} /> Add contact
              </button>
            </div>
          </div>

          {notice ? (
            <div
              className={`notice ${notice.type === "success" ? "notice-success" : "notice-error"}`}
            >
              <span>
                {notice.type === "success" ? (
                  <CheckCircle2 size={16} />
                ) : (
                  <CircleAlert size={16} />
                )}
              </span>
              {notice.text}
              <button className="ml-auto" onClick={() => setNotice(null)}>
                <X size={14} />
              </button>
            </div>
          ) : null}
          {loading ? (
            <div className="mb-5 flex items-center gap-2 rounded-xl border border-[#e5e5ec] bg-white px-4 py-3 text-xs text-[#777884]">
              <LoaderCircle size={14} className="animate-spin text-[#7540cd]" />{" "}
              Syncing workspace data...
            </div>
          ) : null}

          {view === "dashboard" ? (
            <DashboardView
              stats={stats}
              todayFollowUps={todayFollowUps}
              overdueFollowUps={overdueFollowUps}
              contacts={contacts}
              activities={activities}
              onOpenFollowUp={openFollowUp}
              onCompleteFollowUp={toggleFollowUp}
              onOpenContact={openDetails}
              onViewFollowUps={() => setViewAndClose("follow-ups")}
              onViewContacts={() => setViewAndClose("contacts")}
            />
          ) : null}
          {["contacts", "nextgen", "upskills"].includes(view) ? (
            <ContactsView
              contacts={visibleContacts}
              allContacts={contacts}
              search={search}
              statusFilter={statusFilter}
              interestFilter={interestFilter}
              workspace={effectiveWorkspace}
              onStatusChange={changeStatus}
              onOpenContact={openDetails}
              onEditContact={openEditContact}
              onDeleteContact={deleteContact}
              onOpenFollowUp={openFollowUp}
              onOpenNewContact={() =>
                openNewContact(
                  effectiveWorkspace === "upskills" ? "upskills" : "nextgen",
                )
              }
              onClearFilters={() => {
                setSearch("");
                setStatusFilter("All statuses");
                setInterestFilter("All interest");
              }}
              onStatusFilterChange={setStatusFilter}
              onInterestFilterChange={setInterestFilter}
            />
          ) : null}
          {view === "follow-ups" ? (
            <FollowUpsView
              followUps={visibleFollowUps}
              meetings={upcomingMeetings}
              contacts={contacts}
              onToggle={toggleFollowUp}
              onOpenContact={openDetails}
              onOpenNew={() => openFollowUp()}
              onOpenMeeting={() => openMeeting()}
              onEditMeeting={editMeeting}
              onDeleteMeeting={deleteMeeting}
              onMeetingStatusChange={changeMeetingStatus}
            />
          ) : null}
          {view === "meetings" ? (
            <MeetingsView
              meetings={visibleMeetings}
              contacts={contacts}
              onOpenNew={() => openMeeting()}
              onEdit={editMeeting}
              onDelete={deleteMeeting}
              onStatusChange={changeMeetingStatus}
              onOpenContact={openDetails}
            />
          ) : null}
          {view === "templates" ? (
            <TemplatesView
              templates={visibleTemplates}
              category={templateCategory}
              categories={Array.from(
                new Set(templates.map((template) => template.category)),
              )}
              onCategoryChange={setTemplateCategory}
              onUse={openTemplateUse}
              onEdit={openTemplateEditor}
              onDelete={deleteTemplate}
              onOpenNew={() => openTemplateEditor()}
            />
          ) : null}
          {view === "reports" ? (
            <ReportsView
              stats={stats}
              pipelineData={pipelineData}
              followUpData={followUpData}
              revenueData={revenueData}
              followUpTotal={visibleFollowUps.length}
              revenueTotal={revenueTotal}
              collectedTotal={collectedTotal}
              outstandingTotal={outstandingTotal}
            />
          ) : null}
          {view === "activity" ? (
            <ActivityView activities={activities} contacts={contacts} />
          ) : null}
          {view === "settings" ? <SettingsView /> : null}
        </div>
      </main>

      {drawer === "contact" ? (
        <ContactDrawer
          form={contactForm}
          editing={Boolean(editingContact)}
          saving={saving}
          onChange={updateContactForm}
          onClose={() => setDrawer(null)}
          onSubmit={saveContact}
        />
      ) : null}
      {drawer === "follow-up" ? (
        <FollowUpDrawer
          form={followUpForm}
          contacts={contacts}
          saving={saving}
          onChange={updateFollowUpForm}
          onClose={() => setDrawer(null)}
          onSubmit={saveFollowUp}
        />
      ) : null}
      {drawer === "meeting" ? (
        <MeetingDrawer
          form={meetingForm}
          editing={Boolean(editingMeeting)}
          contacts={contacts}
          saving={saving}
          onChange={updateMeetingForm}
          onClose={() => setDrawer(null)}
          onSubmit={saveMeeting}
        />
      ) : null}
      {drawer === "template-use" && selectedTemplate ? (
        <TemplateUseDrawer
          template={selectedTemplate}
          contacts={contacts}
          contactId={templateContactId}
          body={templateBody}
          onBodyChange={setTemplateBody}
          onContactChange={setTemplateContactId}
          copied={copied}
          onCopy={copyTemplateMessage}
          onSend={sendTemplateMessage}
          onClose={() => setDrawer(null)}
        />
      ) : null}
      {drawer === "template-edit" ? (
        <TemplateEditDrawer
          form={templateForm}
          editing={Boolean(editingTemplate)}
          saving={saving}
          onChange={updateTemplateForm}
          onClose={() => setDrawer(null)}
          onSubmit={saveTemplate}
        />
      ) : null}
      {drawer === "detail" && selectedContact ? (
        <DetailDrawer
          contact={
            contacts.find((item) => item.id === selectedContact.id) ??
            selectedContact
          }
          activities={activities.filter(
            (item) => item.contact_id === selectedContact.id,
          )}
          followUps={followUps.filter(
            (item) => item.contact_id === selectedContact.id,
          )}
          noteText={noteText}
          copied={copied}
          onNoteChange={setNoteText}
          onAddNote={addNote}
          onClose={() => setDrawer(null)}
          onEdit={() => openEditContact(selectedContact)}
          onDelete={() => deleteContact(selectedContact)}
          onOpenFollowUp={() => openFollowUp(selectedContact)}
          onOpenWhatsApp={openWhatsApp}
          onCopyMessage={copyMessage}
          onStatusChange={changeStatus}
        />
      ) : null}
    </div>
  );
}

function toDateTimeLocal(date: Date): string {
  const pad = (value: number) => value.toString().padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

function DashboardView({
  stats,
  todayFollowUps,
  overdueFollowUps,
  contacts,
  activities,
  onOpenFollowUp,
  onCompleteFollowUp,
  onOpenContact,
  onViewFollowUps,
  onViewContacts,
}: {
  stats: {
    total: number;
    newContacts: number;
    interested: number;
    converted: number;
  };
  todayFollowUps: FollowUp[];
  overdueFollowUps: FollowUp[];
  contacts: Contact[];
  activities: ActivityItem[];
  onOpenFollowUp: () => void;
  onCompleteFollowUp: (followUp: FollowUp) => void;
  onOpenContact: (contact: Contact) => void;
  onViewFollowUps: () => void;
  onViewContacts: () => void;
}) {
  const statCards = [
    {
      label: "Total contacts",
      value: stats.total,
      change: "Across both workspaces",
      icon: UsersRound,
      tone: "purple",
    },
    {
      label: "New this month",
      value: stats.newContacts,
      change: "Fresh opportunities",
      icon: UserRoundPlus,
      tone: "blue",
    },
    {
      label: "High intent",
      value: stats.interested,
      change: "Ready for a next step",
      icon: Sparkles,
      tone: "amber",
    },
    {
      label: "Converted",
      value: stats.converted,
      change: "Clients & partners",
      icon: CheckCircle2,
      tone: "green",
    },
  ];
  return (
    <div className="animate-fade-in space-y-6">
      <div className="grid gap-3 grid-cols-2 sm:grid-cols-2 xl:grid-cols-4">
        {statCards.map((stat) => (
          <div key={stat.label} className="stat-card">
            <div className={`stat-icon stat-icon-${stat.tone}`}>
              <stat.icon size={17} />
            </div>
            <div className="mt-5 flex items-end justify-between gap-2">
              <div>
                <p className="text-2xl font-semibold tracking-[-0.04em] text-[#282936]">
                  {stat.value}
                </p>
                <p className="mt-1 text-xs font-medium text-[#686a77]">
                  {stat.label}
                </p>
                <span className="mb-1 text-right text-[10px] leading-4 text-[#a0a1a9]">
                  {stat.change}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>
      <div className="grid gap-6 xl:grid-cols-[1.35fr_0.9fr]">
        <section className="panel">
          <div className="panel-header">
            <div>
              <p className="eyebrow">Priority list</p>
              <h2 className="panel-title">Today&apos;s follow-ups</h2>
            </div>
            <button className="text-button" onClick={onViewFollowUps}>
              View all <ArrowUpRight size={14} />
            </button>
          </div>
          {todayFollowUps.length === 0 ? (
            <EmptyState
              icon={CheckCircle2}
              title="No follow-ups today"
              text="Enjoy the clear space or schedule the next conversation."
              actionLabel="Schedule follow-up"
              onAction={onOpenFollowUp}
            />
          ) : (
            <div className="divide-y divide-[#eff0f3]">
              {todayFollowUps.slice(0, 4).map((followUp) => (
                <FollowUpRow
                  key={followUp.id}
                  followUp={followUp}
                  contacts={contacts}
                  onToggle={onCompleteFollowUp}
                  onOpenContact={onOpenContact}
                />
              ))}
            </div>
          )}
          {overdueFollowUps.length > 0 ? (
            <div className="mt-4 flex items-center gap-2 rounded-xl bg-[#fff5f3] px-3.5 py-3 text-xs font-medium text-[#bf5147]">
              <CircleAlert size={15} /> {overdueFollowUps.length} overdue{" "}
              {overdueFollowUps.length === 1
                ? "follow-up needs"
                : "follow-ups need"}{" "}
              attention.
              <button
                className="ml-auto font-bold underline"
                onClick={onViewFollowUps}
              >
                Review
              </button>
            </div>
          ) : null}
        </section>
        <section className="panel">
          <div className="panel-header">
            <div>
              <p className="eyebrow">Latest movement</p>
              <h2 className="panel-title">Recent activity</h2>
            </div>
            <button
              className="icon-button"
              aria-label="View activity"
              onClick={onViewFollowUps}
            >
              <MoreHorizontal size={17} />
            </button>
          </div>
          {activities.length === 0 ? (
            <EmptyState
              icon={Activity}
              title="Your timeline is quiet"
              text="Contact updates will show up here."
            />
          ) : (
            <div className="space-y-5">
              {activities.slice(0, 5).map((activity) => (
                <ActivityRow
                  key={activity.id}
                  activity={activity}
                  contact={contacts.find(
                    (contact) => contact.id === activity.contact_id,
                  )}
                />
              ))}
            </div>
          )}
        </section>
      </div>
      <section className="panel">
        <div className="panel-header">
          <div>
            <p className="eyebrow">Keep it moving</p>
            <h2 className="panel-title">Recently added contacts</h2>
          </div>
          <button className="text-button" onClick={onViewContacts}>
            See contacts <ArrowUpRight size={14} />
          </button>
        </div>
        <div className="grid gap-3 md:grid-cols-3">
          {contacts.slice(0, 3).map((contact) => (
            <button
              key={contact.id}
              onClick={() => onOpenContact(contact)}
              className="contact-preview text-left"
            >
              <span
                className={`avatar ${contact.workspace === "upskills" ? "avatar-green" : "avatar-purple"}`}
              >
                {initials(contact.name)}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-semibold text-[#363640]">
                  {contact.name}
                </span>
                <span className="mt-1 block truncate text-xs text-[#92939c]">
                  {contact.company}
                </span>
              </span>
              <span className={`status-badge ${statusClass(contact.status)}`}>
                {contact.status}
              </span>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}

function ContactsView({
  contacts,
  allContacts,
  search,
  statusFilter,
  interestFilter,
  workspace,
  onStatusChange,
  onOpenContact,
  onEditContact,
  onDeleteContact,
  onOpenFollowUp,
  onOpenNewContact,
  onClearFilters,
  onStatusFilterChange,
  onInterestFilterChange,
}: {
  contacts: Contact[];
  allContacts: Contact[];
  search: string;
  statusFilter: string;
  interestFilter: string;
  workspace: WorkspaceFilter;
  onStatusChange: (contact: Contact, status: string) => void;
  onOpenContact: (contact: Contact) => void;
  onEditContact: (contact: Contact) => void;
  onDeleteContact: (contact: Contact) => void;
  onOpenFollowUp: (contact?: Contact) => void;
  onOpenNewContact: () => void;
  onClearFilters: () => void;
  onStatusFilterChange: (value: string) => void;
  onInterestFilterChange: (value: string) => void;
}) {
  const statuses =
    workspace === "upskills"
      ? upSkillsStatuses
      : workspace === "nextgen"
        ? nextGenStatuses
        : Array.from(new Set(allContacts.map((contact) => contact.status)));
  const hasFilters = Boolean(
    search ||
    statusFilter !== "All statuses" ||
    interestFilter !== "All interest",
  );
  return (
    <section className="animate-fade-in panel overflow-hidden">
      <div className="panel-header flex-wrap gap-3">
        <div>
          <p className="eyebrow">Relationship list</p>
          <h2 className="panel-title">
            {contacts.length} {contacts.length === 1 ? "contact" : "contacts"}
          </h2>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="filter-select">
            <Filter size={13} />
            <select
              value={statusFilter}
              onChange={(event) => onStatusFilterChange(event.target.value)}
            >
              <option>All statuses</option>
              {statuses.map((status) => (
                <option key={status}>{status}</option>
              ))}
            </select>
            <ChevronDown size={13} />
          </div>
          <div className="filter-select">
            <SlidersHorizontal size={13} />
            <select
              value={interestFilter}
              onChange={(event) => onInterestFilterChange(event.target.value)}
            >
              <option>All interest</option>
              {interests.map((interest) => (
                <option key={interest}>{interest}</option>
              ))}
            </select>
            <ChevronDown size={13} />
          </div>
          {hasFilters ? (
            <button className="text-button px-2" onClick={onClearFilters}>
              Clear
            </button>
          ) : null}
          <button className="secondary-button" onClick={() => onOpenFollowUp()}>
            <CalendarDays size={14} /> Schedule
          </button>
        </div>
      </div>
      {contacts.length === 0 ? (
        <EmptyState
          icon={UsersRound}
          title="No contacts match"
          text="Try clearing a filter or add a new relationship."
          actionLabel="Add contact"
          onAction={onOpenNewContact}
        />
      ) : (
        <div className="overflow-x-auto">
          <table className="data-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Workspace</th>
                <th>Contact</th>
                <th>Status</th>
                <th>Interest</th>
                <th>Next follow-up</th>
                <th className="text-right">Action</th>
              </tr>
            </thead>
            <tbody>
              {contacts.map((contact) => (
                <tr key={contact.id}>
                  <td>
                    <button
                      onClick={() => onOpenContact(contact)}
                      className="flex items-center gap-3 text-left"
                    >
                      <span
                        className={`avatar ${contact.workspace === "upskills" ? "avatar-green" : "avatar-purple"}`}
                      >
                        {initials(contact.name)}
                      </span>
                      <span className="min-w-0">
                        <span className="block max-w-[170px] truncate text-sm font-semibold text-[#383844]">
                          {contact.name}
                        </span>
                        <span className="mt-0.5 block max-w-[170px] truncate text-xs text-[#92939c]">
                          {contact.company}
                        </span>
                      </span>
                    </button>
                  </td>
                  <td>
                    <span className="workspace-label">
                      <span
                        className={`workspace-dot ${contact.workspace === "upskills" ? "workspace-dot-green" : ""}`}
                      />
                      {contact.workspace === "upskills"
                        ? "UpSkills"
                        : "NextGen"}
                    </span>
                  </td>
                  <td>
                    <span className="block text-xs font-medium text-[#60616c]">
                      {contact.phone || "No phone"}
                    </span>
                    <span className="mt-1 block max-w-[150px] truncate text-[11px] text-[#999aa2]">
                      {contact.email || "No email"}
                    </span>
                  </td>
                  <td>
                    <select
                      className={`status-badge status-select ${statusClass(contact.status)}`}
                      value={contact.status}
                      onChange={(event) =>
                        onStatusChange(contact, event.target.value)
                      }
                    >
                      {(contact.workspace === "upskills"
                        ? upSkillsStatuses
                        : nextGenStatuses
                      ).map((status) => (
                        <option key={status}>{status}</option>
                      ))}
                    </select>
                  </td>
                  <td>
                    <span
                      className={`interest-pill ${interestClass(contact.interest)}`}
                    >
                      <span className="h-1.5 w-1.5 rounded-full bg-current" />
                      {contact.interest}
                    </span>
                  </td>
                  <td>
                    <span
                      className={`text-xs font-medium ${contact.next_follow_up && new Date(`${contact.next_follow_up}T00:00:00`).getTime() < Date.now() ? "text-[#c45149]" : "text-[#666873]"}`}
                    >
                      {formatDate(contact.next_follow_up)}
                    </span>
                  </td>
                  <td>
                    <div className="flex justify-end gap-1">
                      <button
                        className="icon-button-sm"
                        onClick={() => onOpenFollowUp(contact)}
                        aria-label="Schedule follow-up"
                      >
                        <CalendarDays size={14} />
                      </button>
                      <button
                        className="icon-button-sm"
                        onClick={() => onEditContact(contact)}
                        aria-label="Edit contact"
                      >
                        <Pencil size={14} />
                      </button>
                      <button
                        className="icon-button-sm text-[#c45149] hover:bg-[#fff1ef]"
                        onClick={() => onDeleteContact(contact)}
                        aria-label="Delete contact"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

function FollowUpsView({
  followUps,
  meetings,
  contacts,
  onToggle,
  onOpenContact,
  onOpenNew,
  onOpenMeeting,
  onEditMeeting,
  onDeleteMeeting,
  onMeetingStatusChange,
}: {
  followUps: FollowUp[];
  meetings: Meeting[];
  contacts: Contact[];
  onToggle: (followUp: FollowUp) => void;
  onOpenContact: (contact: Contact) => void;
  onOpenNew: () => void;
  onOpenMeeting: () => void;
  onEditMeeting: (meeting: Meeting) => void;
  onDeleteMeeting: (meeting: Meeting) => void;
  onMeetingStatusChange: (meeting: Meeting, status: Meeting["status"]) => void;
}) {
  const pending = followUps
    .filter((item) => !item.completed)
    .sort(
      (a, b) => new Date(a.due_at).getTime() - new Date(b.due_at).getTime(),
    );
  const completed = followUps
    .filter((item) => item.completed)
    .sort(
      (a, b) => new Date(b.due_at).getTime() - new Date(a.due_at).getTime(),
    );
  return (
    <div className="animate-fade-in grid gap-6 xl:grid-cols-[1.4fr_0.8fr]">
      <section className="panel">
        <div className="panel-header">
          <div>
            <p className="eyebrow">Open loops</p>
            <h2 className="panel-title">
              Pending follow-ups{" "}
              <span className="ml-1 text-sm font-medium text-[#a0a1aa]">
                {pending.length}
              </span>
            </h2>
          </div>
          <button className="primary-button" onClick={onOpenNew}>
            <Plus size={15} /> Add follow-up
          </button>
        </div>
        <div className="space-y-2">
          {pending.length === 0 ? (
            <EmptyState
              icon={CheckCircle2}
              title="Everything is up to date"
              text="There are no pending follow-ups in this view."
              actionLabel="Schedule one"
              onAction={onOpenNew}
            />
          ) : (
            pending.map((followUp) => (
              <FollowUpListItem
                key={followUp.id}
                followUp={followUp}
                contact={contacts.find(
                  (contact) => contact.id === followUp.contact_id,
                )}
                onToggle={onToggle}
                onOpenContact={onOpenContact}
              />
            ))
          )}
        </div>
      </section>
      <section className="panel">
        <div className="panel-header">
          <div>
            <p className="eyebrow">Closed loops</p>
            <h2 className="panel-title">Completed</h2>
          </div>
          <CheckCircle2 size={18} className="text-[#4eae87]" />
        </div>
        {completed.length === 0 ? (
          <p className="py-10 text-center text-xs text-[#9b9ca5]">
            Completed follow-ups will appear here.
          </p>
        ) : (
          <div className="space-y-3">
            {completed.slice(0, 8).map((followUp) => (
              <FollowUpListItem
                key={followUp.id}
                followUp={followUp}
                contact={contacts.find(
                  (contact) => contact.id === followUp.contact_id,
                )}
                onToggle={onToggle}
                onOpenContact={onOpenContact}
              />
            ))}
          </div>
        )}
      </section>
      <section className="panel xl:col-span-2">
        <div className="panel-header">
          <div>
            <p className="eyebrow">Shared action calendar</p>
            <h2 className="panel-title">
              Upcoming appointments{" "}
              <span className="ml-1 text-sm font-medium text-[#a0a1aa]">
                {meetings.length}
              </span>
            </h2>
            <p className="mt-1 text-xs text-[#92939c]">
              Meetings live here with follow-ups so the next conversation is
              always in one place.
            </p>
          </div>
          <button className="primary-button" onClick={onOpenMeeting}>
            <Plus size={15} /> Schedule meeting
          </button>
        </div>
        {meetings.length === 0 ? (
          <EmptyState
            icon={CalendarDays}
            title="No upcoming appointments"
            text="Schedule a client call or coaching discussion to see it here."
            actionLabel="Schedule meeting"
            onAction={onOpenMeeting}
          />
        ) : (
          <div className="grid gap-3 lg:grid-cols-2">
            {meetings.slice(0, 6).map((meeting) => (
              <MeetingListItem
                key={meeting.id}
                meeting={meeting}
                contact={contacts.find(
                  (contact) => contact.id === meeting.contact_id,
                )}
                onEdit={onEditMeeting}
                onDelete={onDeleteMeeting}
                onStatusChange={onMeetingStatusChange}
                onOpenContact={onOpenContact}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

function FollowUpRow({
  followUp,
  contacts,
  onToggle,
  onOpenContact,
}: {
  followUp: FollowUp;
  contacts: Contact[];
  onToggle: (followUp: FollowUp) => void;
  onOpenContact: (contact: Contact) => void;
}) {
  const contact = contacts.find((item) => item.id === followUp.contact_id);
  return (
    <div className="flex items-center gap-3 py-4">
      <button
        className={`check-button ${followUp.completed ? "check-button-done" : ""}`}
        onClick={() => onToggle(followUp)}
        aria-label="Mark follow-up complete"
      >
        {followUp.completed ? <Check size={13} /> : null}
      </button>
      <div className="min-w-0 flex-1">
        <p
          className={`truncate text-sm font-semibold ${followUp.completed ? "text-[#9b9ca5] line-through" : "text-[#41414c]"}`}
        >
          {followUp.title}
        </p>
        <div className="mt-1 flex items-center gap-2 text-[11px] text-[#999aa3]">
          <span>{contact?.name ?? "Unknown contact"}</span>
          <span>·</span>
          <span>{followUp.method}</span>
        </div>
      </div>
      <div className="hidden text-right sm:block">
        <p className="text-[11px] font-semibold text-[#666873]">
          {formatDateTime(followUp.due_at)}
        </p>
        <p className="mt-1 text-[10px] text-[#a2a3ab]">{followUp.category}</p>
      </div>
      {contact ? (
        <button
          className="icon-button-sm"
          onClick={() => onOpenContact(contact)}
          aria-label="Open contact"
        >
          <ArrowUpRight size={14} />
        </button>
      ) : null}
    </div>
  );
}

function FollowUpListItem({
  followUp,
  contact,
  onToggle,
  onOpenContact,
}: {
  followUp: FollowUp;
  contact?: Contact;
  onToggle: (followUp: FollowUp) => void;
  onOpenContact: (contact: Contact) => void;
}) {
  const overdue = isOverdue(followUp.due_at, followUp.completed);
  return (
    <div className={`follow-up-item ${overdue ? "follow-up-overdue" : ""}`}>
      <button
        className={`check-button ${followUp.completed ? "check-button-done" : ""}`}
        onClick={() => onToggle(followUp)}
        aria-label="Toggle follow-up"
      >
        {followUp.completed ? <Check size={13} /> : null}
      </button>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <p
            className={`truncate text-sm font-semibold ${followUp.completed ? "text-[#9b9ca5] line-through" : "text-[#41414c]"}`}
          >
            {followUp.title}
          </p>
          {overdue ? (
            <span className="status-badge badge-danger">Overdue</span>
          ) : null}
        </div>
        <p className="mt-1 truncate text-xs text-[#92939c]">
          {contact?.name ?? "Unknown contact"} · {followUp.category}
        </p>
      </div>
      <div className="text-right">
        <p
          className={`text-xs font-semibold ${overdue ? "text-[#c45149]" : "text-[#666873]"}`}
        >
          {formatDateTime(followUp.due_at)}
        </p>
        <p className="mt-1 text-[10px] text-[#a2a3ab]">{followUp.method}</p>
      </div>
      {contact ? (
        <button
          className="icon-button-sm"
          onClick={() => onOpenContact(contact)}
          aria-label="Open contact"
        >
          <ArrowUpRight size={14} />
        </button>
      ) : null}
    </div>
  );
}

function MeetingsView({
  meetings,
  contacts,
  onOpenNew,
  onEdit,
  onDelete,
  onStatusChange,
  onOpenContact,
}: {
  meetings: Meeting[];
  contacts: Contact[];
  onOpenNew: () => void;
  onEdit: (meeting: Meeting) => void;
  onDelete: (meeting: Meeting) => void;
  onStatusChange: (meeting: Meeting, status: Meeting["status"]) => void;
  onOpenContact: (contact: Contact) => void;
}) {
  const scheduled = meetings.filter(
    (meeting) => meeting.status === "Scheduled",
  );
  const completed = meetings.filter(
    (meeting) => meeting.status === "Completed",
  );
  const cancelled = meetings.filter(
    (meeting) => meeting.status === "Cancelled",
  );
  return (
    <div className="animate-fade-in space-y-6">
      <div className="grid gap-3 sm:grid-cols-3">
        <div className="stat-card">
          <div className="stat-icon stat-icon-purple">
            <CalendarDays size={17} />
          </div>
          <p className="mt-5 text-2xl font-semibold tracking-[-0.04em] text-[#282936]">
            {scheduled.length}
          </p>
          <p className="mt-1 text-xs font-medium text-[#686a77]">Scheduled</p>
        </div>
        <div className="stat-card">
          <div className="stat-icon stat-icon-green">
            <CheckCircle2 size={17} />
          </div>
          <p className="mt-5 text-2xl font-semibold tracking-[-0.04em] text-[#282936]">
            {completed.length}
          </p>
          <p className="mt-1 text-xs font-medium text-[#686a77]">
            With minutes logged
          </p>
        </div>
        <div className="stat-card">
          <div className="stat-icon stat-icon-amber">
            <Clock3 size={17} />
          </div>
          <p className="mt-5 text-2xl font-semibold tracking-[-0.04em] text-[#282936]">
            {cancelled.length}
          </p>
          <p className="mt-1 text-xs font-medium text-[#686a77]">Cancelled</p>
        </div>
      </div>
      <section className="panel">
        <div className="panel-header">
          <div>
            <p className="eyebrow">Appointment book</p>
            <h2 className="panel-title">All meetings</h2>
            <p className="mt-1 text-xs text-[#92939c]">
              Schedule a call, then come back here to record what happened.
            </p>
          </div>
          <button className="primary-button" onClick={onOpenNew}>
            <Plus size={15} /> Schedule meeting
          </button>
        </div>
        {meetings.length === 0 ? (
          <EmptyState
            icon={CalendarDays}
            title="No meetings yet"
            text="Create your first client call or coaching partnership appointment."
            actionLabel="Schedule meeting"
            onAction={onOpenNew}
          />
        ) : (
          <div className="space-y-3">
            {meetings.map((meeting) => (
              <MeetingListItem
                key={meeting.id}
                meeting={meeting}
                contact={contacts.find(
                  (contact) => contact.id === meeting.contact_id,
                )}
                onEdit={onEdit}
                onDelete={onDelete}
                onStatusChange={onStatusChange}
                onOpenContact={onOpenContact}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

function MeetingListItem({
  meeting,
  contact,
  onEdit,
  onDelete,
  onStatusChange,
  onOpenContact,
}: {
  meeting: Meeting;
  contact?: Contact;
  onEdit: (meeting: Meeting) => void;
  onDelete: (meeting: Meeting) => void;
  onStatusChange: (meeting: Meeting, status: Meeting["status"]) => void;
  onOpenContact: (contact: Contact) => void;
}) {
  const statusTone =
    meeting.status === "Completed"
      ? "badge-success"
      : meeting.status === "Cancelled"
        ? "badge-danger"
        : "badge-purple";
  return (
    <div className="meeting-item">
      <div className="meeting-date">
        <span>
          {new Intl.DateTimeFormat("en-IN", { month: "short" })
            .format(new Date(meeting.scheduled_at))
            .toUpperCase()}
        </span>
        <strong>
          {new Intl.DateTimeFormat("en-IN", { day: "2-digit" }).format(
            new Date(meeting.scheduled_at),
          )}
        </strong>
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <p className="truncate text-sm font-semibold text-[#41414c]">
            {meeting.title}
          </p>
          <span className={`status-badge ${statusTone}`}>
            {meeting.meeting_type}
          </span>
        </div>
        <p className="mt-1 truncate text-xs text-[#8f909a]">
          {contact?.name ?? "Unknown contact"} ·{" "}
          {contact?.company ?? "Unknown business"}
        </p>
        <div className="mt-2 flex flex-wrap items-center gap-3 text-[11px] text-[#777883]">
          <span className="inline-flex items-center gap-1">
            <Clock3 size={12} /> {formatDateTime(meeting.scheduled_at)}
          </span>
          <span>{meeting.duration_minutes} min</span>
          {meeting.minutes ? (
            <span className="inline-flex items-center gap-1 text-[#4e9f7d]">
              <NotebookPen size={12} /> Minutes logged
            </span>
          ) : null}
        </div>
        {meeting.agenda ? (
          <p className="mt-2 line-clamp-2 text-xs leading-5 text-[#9a9ba4]">
            {meeting.agenda}
          </p>
        ) : null}
      </div>
      <div className="flex shrink-0 items-center gap-1">
        <select
          className={`status-badge status-select ${statusTone}`}
          value={meeting.status}
          onChange={(event) =>
            onStatusChange(meeting, event.target.value as Meeting["status"])
          }
        >
          <option>Scheduled</option>
          <option>Completed</option>
          <option>Cancelled</option>
        </select>
        {contact ? (
          <button
            className="icon-button-sm"
            onClick={() => onOpenContact(contact)}
            aria-label="Open contact"
          >
            <ArrowUpRight size={14} />
          </button>
        ) : null}
        <button
          className="icon-button-sm"
          onClick={() => onEdit(meeting)}
          aria-label="Edit meeting"
        >
          <Pencil size={14} />
        </button>
        <button
          className="icon-button-sm text-[#c45149] hover:bg-[#fff1ef]"
          onClick={() => onDelete(meeting)}
          aria-label="Delete meeting"
        >
          <Trash2 size={14} />
        </button>
      </div>
    </div>
  );
}

function ActivityView({
  activities,
  contacts,
}: {
  activities: ActivityItem[];
  contacts: Contact[];
}) {
  return (
    <section className="animate-fade-in panel max-w-3xl">
      <div className="panel-header">
        <div>
          <p className="eyebrow">The paper trail</p>
          <h2 className="panel-title">Everything that moved</h2>
        </div>
        <Activity size={18} className="text-[#7540cd]" />
      </div>
      {activities.length === 0 ? (
        <EmptyState
          icon={Activity}
          title="No activity yet"
          text="Your contact timeline will build as the team works."
        />
      ) : (
        <div className="space-y-1">
          {activities.map((activity) => (
            <ActivityRow
              key={activity.id}
              activity={activity}
              contact={contacts.find(
                (contact) => contact.id === activity.contact_id,
              )}
              detailed
            />
          ))}
        </div>
      )}
    </section>
  );
}

function SettingsView() {
  return (
    <section className="animate-fade-in grid max-w-3xl gap-4">
      <div className="panel">
        <div className="panel-header">
          <div>
            <p className="eyebrow">Workspace preferences</p>
            <h2 className="panel-title">Keep it simple</h2>
          </div>
          <Settings size={18} className="text-[#7540cd]" />
        </div>
        <div className="space-y-4">
          <div className="settings-row">
            <span>
              <span className="block text-sm font-semibold text-[#41414c]">
                Default workspace
              </span>
              <span className="mt-1 block text-xs text-[#92939c]">
                Choose which business opens first when adding a contact.
              </span>
            </span>
            <span className="rounded-lg border border-[#e4e5eb] bg-[#fafafd] px-3 py-2 text-xs font-semibold text-[#60616d]">
              All businesses
            </span>
          </div>
          <div className="settings-row">
            <span>
              <span className="block text-sm font-semibold text-[#41414c]">
                Daily follow-up reminders
              </span>
              <span className="mt-1 block text-xs text-[#92939c]">
                Your dashboard highlights today&apos;s open conversations.
              </span>
            </span>
            <span className="rounded-full bg-[#e9f8f2] px-2.5 py-1 text-[11px] font-bold text-[#37866b]">
              On
            </span>
          </div>
          <div className="settings-row">
            <span>
              <span className="block text-sm font-semibold text-[#41414c]">
                Static internal access
              </span>
              <span className="mt-1 block text-xs text-[#92939c]">
                This workspace uses the lightweight internal sign-in provided
                for your team.
              </span>
            </span>
            <span className="rounded-lg border border-[#e4e5eb] bg-[#fafafd] px-3 py-2 text-xs font-semibold text-[#60616d]">
              Enabled
            </span>
          </div>
        </div>
      </div>
      <div className="rounded-2xl border border-[#e3ddf2] bg-[#f8f5fd] p-5">
        <div className="flex gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-[#7540cd]">
            <Sparkles size={17} />
          </div>
          <div>
            <p className="text-sm font-bold text-[#3f3154]">
              A calm CRM for a busy team
            </p>
            <p className="mt-1 max-w-xl text-xs leading-5 text-[#746a80]">
              Keep contacts, conversations, and next steps together without
              turning your daily work into a maze of screens.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

function TemplatesView({
  templates,
  category,
  categories,
  onCategoryChange,
  onUse,
  onEdit,
  onDelete,
  onOpenNew,
}: {
  templates: MessageTemplate[];
  category: string;
  categories: string[];
  onCategoryChange: (value: string) => void;
  onUse: (template: MessageTemplate) => void;
  onEdit: (template: MessageTemplate) => void;
  onDelete: (template: MessageTemplate) => void;
  onOpenNew: () => void;
}) {
  return (
    <section className="animate-fade-in panel overflow-hidden">
      <div className="panel-header flex-wrap gap-3">
        <div>
          <p className="eyebrow">WhatsApp library</p>
          <h2 className="panel-title">
            {templates.length} ready-to-send{" "}
            {templates.length === 1 ? "template" : "templates"}
          </h2>
          <p className="mt-1 text-xs text-[#92939c]">
            Pick a template, personalize it for one contact, then copy it or
            open WhatsApp with the text ready.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="filter-select">
            <Filter size={13} />
            <select
              value={category}
              onChange={(event) => onCategoryChange(event.target.value)}
            >
              <option>All categories</option>
              {categories.map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>
            <ChevronDown size={13} />
          </div>
          <button className="primary-button" onClick={onOpenNew}>
            <Plus size={15} /> New template
          </button>
        </div>
      </div>
      {templates.length === 0 ? (
        <EmptyState
          icon={MessageSquareText}
          title="No templates in this view"
          text="Save your best WhatsApp messages so the whole team can reuse them in one click."
          actionLabel="New template"
          onAction={onOpenNew}
        />
      ) : (
        <div className="grid gap-3 px-5 pb-5 lg:grid-cols-2">
          {templates.map((template) => (
            <article
              key={template.id}
              className="rounded-2xl border border-[#e7e8ee] bg-white p-4 shadow-[0_1px_2px_rgba(30,25,50,0.04)] transition hover:border-[#d8cef0]"
            >
              <div className="flex items-start gap-2">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="truncate text-sm font-semibold text-[#3a3a46]">
                      {template.name}
                    </h3>
                    <span className="status-badge badge-purple">
                      {template.category}
                    </span>
                  </div>
                  <p className="mt-1 text-[11px] font-medium text-[#a0a1ab]">
                    {template.workspace === "shared"
                      ? "Both businesses"
                      : workspaceLabel(template.workspace)}
                  </p>
                </div>
              </div>
              <p className="mt-3 line-clamp-3 whitespace-pre-wrap rounded-xl bg-[#f8f7fb] px-3 py-2.5 text-xs leading-5 text-[#6d6e7a]">
                {template.body}
              </p>
              <div className="mt-3 flex items-center gap-1">
                <button
                  className="secondary-button"
                  onClick={() => onUse(template)}
                >
                  <Send size={13} /> Use
                </button>
                <span className="flex-1" />
                <button
                  className="icon-button-sm"
                  onClick={() => onEdit(template)}
                  aria-label="Edit template"
                >
                  <Pencil size={14} />
                </button>
                <button
                  className="icon-button-sm text-[#c45149] hover:bg-[#fff1ef]"
                  onClick={() => onDelete(template)}
                  aria-label="Delete template"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

function TemplateUseDrawer({
  template,
  contacts,
  contactId,
  body,
  onBodyChange,
  onContactChange,
  copied,
  onCopy,
  onSend,
  onClose,
}: {
  template: MessageTemplate;
  contacts: Contact[];
  contactId: string;
  body: string;
  onBodyChange: (value: string) => void;
  onContactChange: (value: string) => void;
  copied: boolean;
  onCopy: () => void;
  onSend: () => void;
  onClose: () => void;
}) {
  const contact = contacts.find((item) => item.id === contactId);
  const preview = resolveTemplateBody(body, contact);
  return (
    <DrawerShell
      title="Use template"
      subtitle={template.name}
      onClose={onClose}
    >
      <div className="drawer-body space-y-5">
        <Field label="Send to" required>
          <select
            className="form-input"
            value={contactId}
            onChange={(event) => onContactChange(event.target.value)}
          >
            <option value="">Choose a contact</option>
            {contacts.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name} · {item.company}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Message">
          <textarea
            className="form-input min-h-[170px] resize-y"
            value={body}
            onChange={(event) => onBodyChange(event.target.value)}
            placeholder="Write your message..."
          />
        </Field>
        <div className="rounded-2xl border border-[#e7e8ee] bg-[#fafafd] p-4">
          <p className="eyebrow">
            Preview{contact ? ` for ${contact.name}` : ""}
          </p>
          <p className="mt-2 whitespace-pre-wrap text-xs leading-5 text-[#5c5d68]">
            {preview}
          </p>
        </div>
        <p className="text-[11px] leading-5 text-[#9b9ca5]">
          Tip:{" "}
          <code className="rounded bg-[#f1ecfb] px-1 py-0.5 text-[#7540cd]">
            {"{{name}}"}
          </code>{" "}
          and{" "}
          <code className="rounded bg-[#f1ecfb] px-1 py-0.5 text-[#7540cd]">
            {"{{company}}"}
          </code>{" "}
          fill in automatically from the contact you choose.
        </p>
      </div>
      <div className="drawer-footer">
        <button type="button" className="secondary-button" onClick={onCopy}>
          {copied ? <Check size={14} /> : <Copy size={14} />}
          {copied ? "Copied" : "Copy message"}
        </button>
        <button type="button" className="primary-button" onClick={onSend}>
          <MessageCircle size={15} /> Open WhatsApp
        </button>
      </div>
    </DrawerShell>
  );
}

function TemplateEditDrawer({
  form,
  editing,
  saving,
  onChange,
  onClose,
  onSubmit,
}: {
  form: TemplateForm;
  editing: boolean;
  saving: boolean;
  onChange: <K extends keyof TemplateForm>(
    key: K,
    value: TemplateForm[K],
  ) => void;
  onClose: () => void;
  onSubmit: (event: React.FormEvent<HTMLFormElement>) => void;
}) {
  return (
    <DrawerShell
      title={editing ? "Edit template" : "New template"}
      subtitle={
        editing
          ? "Refine the wording your team reuses."
          : "Save a strong message once so the team never retypes it."
      }
      onClose={onClose}
    >
      <form onSubmit={onSubmit} className="flex h-full flex-col">
        <div className="drawer-body space-y-5">
          <Field label="Workspace">
            <select
              className="form-input"
              value={form.workspace}
              onChange={(event) =>
                onChange(
                  "workspace",
                  event.target.value as TemplateForm["workspace"],
                )
              }
            >
              <option value="shared">Both businesses</option>
              <option value="nextgen">NextGen Web Services</option>
              <option value="upskills">UpSkills</option>
            </select>
          </Field>
          <Field label="Template name" required>
            <TextInput
              value={form.name}
              onChange={(value) => onChange("name", value)}
              placeholder="e.g. Proposal follow-up"
            />
          </Field>
          <Field label="Category">
            <TextInput
              value={form.category}
              onChange={(value) => onChange("category", value)}
              placeholder="e.g. Follow-up"
            />
          </Field>
          <Field label="Message" required>
            <textarea
              className="form-input min-h-[180px] resize-y"
              value={form.body}
              onChange={(event) => onChange("body", event.target.value)}
              placeholder={"Hi {{name}}, ..."}
            />
          </Field>
          <p className="text-[11px] leading-5 text-[#9b9ca5]">
            Use{" "}
            <code className="rounded bg-[#f1ecfb] px-1 py-0.5 text-[#7540cd]">
              {"{{name}}"}
            </code>{" "}
            and{" "}
            <code className="rounded bg-[#f1ecfb] px-1 py-0.5 text-[#7540cd]">
              {"{{company}}"}
            </code>{" "}
            and they will be filled in automatically when the template is used.
          </p>
        </div>
        <div className="drawer-footer">
          <button type="button" className="secondary-button" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="primary-button" disabled={saving}>
            {saving ? (
              <LoaderCircle size={15} className="animate-spin" />
            ) : (
              <Check size={15} />
            )}
            {editing ? "Save changes" : "Add template"}
          </button>
        </div>
      </form>
    </DrawerShell>
  );
}

function ReportsView({
  stats,
  pipelineData,
  followUpData,
  revenueData,
  followUpTotal,
  revenueTotal,
  collectedTotal,
  outstandingTotal,
}: {
  stats: {
    total: number;
    newContacts: number;
    interested: number;
    converted: number;
  };
  pipelineData: Array<{ name: string; value: number }>;
  followUpData: Array<{ name: string; value: number }>;
  revenueData: Array<{ name: string; revenue: number }>;
  followUpTotal: number;
  revenueTotal: number;
  collectedTotal: number;
  outstandingTotal: number;
}) {
  const conversionRate = stats.total
    ? Math.round((stats.converted / stats.total) * 100)
    : 0;
  const completionRate = followUpTotal
    ? Math.round((followUpData[0].value / followUpTotal) * 100)
    : 0;
  const collectionRate = revenueTotal
    ? Math.round((collectedTotal / revenueTotal) * 100)
    : 0;
  const inr = (value: number) => `₹${value.toLocaleString("en-IN")}`;
  return (
    <div className="animate-fade-in space-y-6">
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <div className="stat-card">
          <div className="stat-icon stat-icon-purple">
            <Handshake size={17} />
          </div>
          <p className="mt-5 text-2xl font-semibold tracking-[-0.04em] text-[#282936]">
            {conversionRate}%
          </p>
          <p className="mt-1 text-xs font-medium text-[#686a77]">
            Pipeline conversion
          </p>
          <p className="mt-0.5 text-[10px] text-[#a0a1a9]">
            {stats.converted} of {stats.total} contacts
          </p>
        </div>
        <div className="stat-card">
          <div className="stat-icon stat-icon-green">
            <CheckCircle2 size={17} />
          </div>
          <p className="mt-5 text-2xl font-semibold tracking-[-0.04em] text-[#282936]">
            {completionRate}%
          </p>
          <p className="mt-1 text-xs font-medium text-[#686a77]">
            Follow-ups completed
          </p>
          <p className="mt-0.5 text-[10px] text-[#a0a1a9]">
            {followUpData[0].value} of {followUpTotal}
          </p>
        </div>
        <div className="stat-card">
          <div className="stat-icon stat-icon-amber">
            <BriefcaseBusiness size={17} />
          </div>
          <p className="mt-5 text-2xl font-semibold tracking-[-0.04em] text-[#282936]">
            {inr(revenueTotal)}
          </p>
          <p className="mt-1 text-xs font-medium text-[#686a77]">
            Project value won
          </p>
          <p className="mt-0.5 text-[10px] text-[#a0a1a9]">
            {collectionRate}% collected
          </p>
        </div>
        <div className="stat-card">
          <div className="stat-icon stat-icon-blue">
            <Clock3 size={17} />
          </div>
          <p className="mt-5 text-2xl font-semibold tracking-[-0.04em] text-[#282936]">
            {inr(outstandingTotal)}
          </p>
          <p className="mt-1 text-xs font-medium text-[#686a77]">
            Payments outstanding
          </p>
          <p className="mt-0.5 text-[10px] text-[#a0a1a9]">
            {inr(collectedTotal)} received
          </p>
        </div>
      </div>
      <div className="grid gap-6 xl:grid-cols-[1.3fr_0.9fr]">
        <section className="panel">
          <div className="panel-header">
            <div>
              <p className="eyebrow">Pipeline</p>
              <h2 className="panel-title">Contacts by stage</h2>
              <p className="mt-1 text-xs text-[#92939c]">
                Where every relationship currently sits, from first touch to
                closed.
              </p>
            </div>
          </div>
          <div className="h-[280px] w-full pl-1 pr-3">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={pipelineData}
                margin={{ top: 8, right: 4, bottom: 24, left: 0 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="#eef0f3"
                />
                <XAxis
                  dataKey="name"
                  tick={{ fontSize: 9, fill: "#8a8c97" }}
                  interval={0}
                  angle={-32}
                  textAnchor="end"
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis
                  allowDecimals={false}
                  tick={{ fontSize: 10, fill: "#8a8c97" }}
                  width={26}
                  tickLine={false}
                  axisLine={false}
                />
                <Tooltip
                  cursor={{ fill: "#f4f1fb" }}
                  contentStyle={{
                    borderRadius: 12,
                    border: "1px solid #e7e8ee",
                    fontSize: 12,
                  }}
                />
                <Bar
                  dataKey="value"
                  fill="#7540cd"
                  radius={[6, 6, 0, 0]}
                  maxBarSize={34}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
        <section className="panel">
          <div className="panel-header">
            <div>
              <p className="eyebrow">Discipline</p>
              <h2 className="panel-title">Follow-up completion</h2>
            </div>
          </div>
          <div className="h-[220px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={followUpData}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={58}
                  outerRadius={88}
                  paddingAngle={4}
                  strokeWidth={0}
                >
                  {followUpData.map((entry, index) => (
                    <Cell
                      key={entry.name}
                      fill={index === 0 ? "#4eae87" : "#e2d9f6"}
                    />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    borderRadius: 12,
                    border: "1px solid #e7e8ee",
                    fontSize: 12,
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex items-center justify-center gap-5 pb-3">
            <span className="flex items-center gap-1.5 text-[11px] font-medium text-[#67686f]">
              <span className="h-2 w-2 rounded-full bg-[#4eae87]" /> Completed
            </span>
            <span className="flex items-center gap-1.5 text-[11px] font-medium text-[#67686f]">
              <span className="h-2 w-2 rounded-full bg-[#e2d9f6]" /> Still open
            </span>
          </div>
        </section>
      </div>
      <section className="panel">
        <div className="panel-header">
          <div>
            <p className="eyebrow">Revenue</p>
            <h2 className="panel-title">Won project value, last 6 months</h2>
          </div>
          <span className="status-badge badge-success">
            {inr(collectedTotal)} collected · {inr(outstandingTotal)} pending
          </span>
        </div>
        <div className="h-[240px] w-full pl-1 pr-3">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={revenueData}
              margin={{ top: 8, right: 8, bottom: 0, left: 0 }}
            >
              <defs>
                <linearGradient id="revenueFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#7540cd" stopOpacity={0.22} />
                  <stop offset="100%" stopColor="#7540cd" stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke="#eef0f3"
              />
              <XAxis
                dataKey="name"
                tick={{ fontSize: 10, fill: "#8a8c97" }}
                tickLine={false}
                axisLine={false}
              />
              <YAxis
                tick={{ fontSize: 10, fill: "#8a8c97" }}
                width={44}
                tickLine={false}
                axisLine={false}
                tickFormatter={(value: number) =>
                  value >= 1000 ? `${Math.round(value / 1000)}k` : `${value}`
                }
              />
              <Tooltip
                formatter={(value) => [inr(Number(value)), "Won value"]}
                contentStyle={{
                  borderRadius: 12,
                  border: "1px solid #e7e8ee",
                  fontSize: 12,
                }}
              />
              <Area
                type="monotone"
                dataKey="revenue"
                stroke="#7540cd"
                strokeWidth={2}
                fill="url(#revenueFill)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </section>
    </div>
  );
}

function ActivityRow({
  activity,
  contact,
  detailed = false,
}: {
  activity: ActivityItem;
  contact?: Contact;
  detailed?: boolean;
}) {
  return (
    <div className={`activity-row ${detailed ? "activity-row-detailed" : ""}`}>
      <span className="activity-icon">
        <Activity size={13} />
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-xs font-semibold text-[#535460]">
          {activity.action}
          {contact ? (
            <span className="font-normal text-[#92939c]">
              {" "}
              · {contact.name}
            </span>
          ) : null}
        </p>
        <p className="mt-1 truncate text-[11px] text-[#999aa3]">
          {activity.detail}
        </p>
      </div>
      <time className="shrink-0 text-[10px] text-[#aaaab2]">
        {formatDateTime(activity.created_at)}
      </time>
    </div>
  );
}

function EmptyState({
  icon: Icon,
  title,
  text,
  actionLabel,
  onAction,
}: {
  icon: LucideIcon;
  title: string;
  text: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  return (
    <div className="flex flex-col items-center justify-center px-5 py-14 text-center">
      <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-2xl bg-[#f2edfb] text-[#7540cd]">
        <Icon size={20} />
      </div>
      <h3 className="text-sm font-bold text-[#4a4a56]">{title}</h3>
      <p className="mt-1.5 max-w-xs text-xs leading-5 text-[#999aa3]">{text}</p>
      {actionLabel && onAction ? (
        <button className="secondary-button mt-4" onClick={onAction}>
          <Plus size={14} /> {actionLabel}
        </button>
      ) : null}
    </div>
  );
}

function ContactDrawer({
  form,
  editing,
  saving,
  onChange,
  onClose,
  onSubmit,
}: {
  form: ContactForm;
  editing: boolean;
  saving: boolean;
  onChange: <K extends keyof ContactForm>(
    key: K,
    value: ContactForm[K],
  ) => void;
  onClose: () => void;
  onSubmit: (event: React.FormEvent<HTMLFormElement>) => void;
}) {
  const statuses =
    form.workspace === "upskills" ? upSkillsStatuses : nextGenStatuses;
  return (
    <DrawerShell
      title={editing ? "Edit contact" : "Add a contact"}
      subtitle={
        editing
          ? "Keep the relationship record current."
          : "Add the essentials now. You can fill in more later."
      }
      onClose={onClose}
    >
      <form
        onSubmit={onSubmit}
        className="flex h-full min-h-0 flex-col overflow-hidden"
      >
        <div className="drawer-body min-h-0 flex-1 space-y-7 overflow-y-auto">
          <div>
            <p className="form-section-title">Workspace</p>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => onChange("workspace", "nextgen")}
                className={`workspace-choice ${form.workspace === "nextgen" ? "workspace-choice-active" : ""}`}
              >
                <BriefcaseBusiness size={15} />
                <span>NextGen</span>
              </button>
              <button
                type="button"
                onClick={() => onChange("workspace", "upskills")}
                className={`workspace-choice ${form.workspace === "upskills" ? "workspace-choice-active workspace-choice-green" : ""}`}
              >
                <GraduationCap size={15} />
                <span>UpSkills</span>
              </button>
            </div>
          </div>
          <div>
            <p className="form-section-title">Basic information</p>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field
                label={
                  form.workspace === "upskills"
                    ? "Director name"
                    : "Contact person"
                }
                required
              >
                <TextInput
                  value={form.name}
                  onChange={(value) => onChange("name", value)}
                  placeholder="e.g. Aisha Patel"
                />
              </Field>
              <Field
                label={
                  form.workspace === "upskills"
                    ? "Coaching institute"
                    : "Business / company"
                }
                required
              >
                <TextInput
                  value={form.company}
                  onChange={(value) => onChange("company", value)}
                  placeholder="e.g. Northstar Studio"
                />
              </Field>
              <Field label="Phone number">
                <TextInput
                  value={form.phone}
                  onChange={(value) => onChange("phone", value)}
                  placeholder="+91 00000 00000"
                  type="tel"
                />
              </Field>
              <Field label="WhatsApp number">
                <TextInput
                  value={form.whatsapp}
                  onChange={(value) => onChange("whatsapp", value)}
                  placeholder="Defaults to phone"
                  type="tel"
                />
              </Field>
              <Field label="Email">
                <TextInput
                  value={form.email}
                  onChange={(value) => onChange("email", value)}
                  placeholder="name@business.com"
                  type="email"
                />
              </Field>
              <Field label="City">
                <TextInput
                  value={form.city}
                  onChange={(value) => onChange("city", value)}
                  placeholder="e.g. Mumbai"
                />
              </Field>
            </div>
            {form.workspace === "upskills" ? (
              <div className="mt-4">
                <Field label="Address">
                  <textarea
                    className="form-input min-h-[76px] resize-y"
                    value={form.address}
                    onChange={(event) =>
                      onChange("address", event.target.value)
                    }
                    placeholder="Institute address"
                  />
                </Field>
              </div>
            ) : null}
          </div>
          <div>
            <p className="form-section-title">Qualification</p>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field
                label={
                  form.workspace === "upskills"
                    ? "Courses interested in"
                    : "Interested service"
                }
              >
                {form.workspace === "upskills" ? (
                  <TextInput
                    value={form.courses}
                    onChange={(value) => onChange("courses", value)}
                    placeholder="Python, web development..."
                  />
                ) : (
                  <select
                    className="form-input"
                    value={form.service}
                    onChange={(event) =>
                      onChange("service", event.target.value)
                    }
                  >
                    <option value="">Select a service</option>
                    {nextGenServices.map((service) => (
                      <option key={service}>{service}</option>
                    ))}
                  </select>
                )}
              </Field>
              <Field label="Interest level">
                <select
                  className="form-input"
                  value={form.interest}
                  onChange={(event) => onChange("interest", event.target.value)}
                >
                  {interests.map((interest) => (
                    <option key={interest}>{interest}</option>
                  ))}
                </select>
              </Field>
              <Field label="Current status">
                <select
                  className="form-input"
                  value={form.status}
                  onChange={(event) => onChange("status", event.target.value)}
                >
                  {statuses.map((status) => (
                    <option key={status}>{status}</option>
                  ))}
                </select>
              </Field>
              <Field label="Next follow-up">
                <TextInput
                  value={form.next_follow_up}
                  onChange={(value) => onChange("next_follow_up", value)}
                  type="date"
                />
              </Field>
            </div>
          </div>
          {form.workspace === "upskills" ? (
            <div>
              <p className="form-section-title">
                Partnership details{" "}
                <span className="font-normal normal-case tracking-normal text-[#a1a2ab]">
                  Optional
                </span>
              </p>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Number of students">
                  <TextInput
                    value={form.student_count}
                    onChange={(value) => onChange("student_count", value)}
                    placeholder="e.g. 450"
                    type="number"
                  />
                </Field>
                <Field label="Computer lab available">
                  <select
                    className="form-input"
                    value={form.lab_available}
                    onChange={(event) =>
                      onChange("lab_available", event.target.value)
                    }
                  >
                    <option value="">Not specified</option>
                    <option value="yes">Yes</option>
                    <option value="no">No</option>
                  </select>
                </Field>
                <Field label="Commission percentage">
                  <TextInput
                    value={form.commission}
                    onChange={(value) => onChange("commission", value)}
                    placeholder="e.g. 12.5"
                    type="number"
                  />
                </Field>
                <Field label="Coupon code">
                  <TextInput
                    value={form.coupon_code}
                    onChange={(value) => onChange("coupon_code", value)}
                    placeholder="e.g. APEX10"
                  />
                </Field>
              </div>
            </div>
          ) : null}
          <div>
            <p className="form-section-title">Notes</p>
            <textarea
              className="form-input min-h-[100px] resize-y"
              value={form.notes}
              onChange={(event) => onChange("notes", event.target.value)}
              placeholder="What should you remember about this relationship?"
            />
          </div>
        </div>
        <div className="drawer-footer sticky bottom-0 z-20 mt-auto shrink-0 border-t border-gray-200 bg-white">
          <button type="button" className="secondary-button" onClick={onClose}>
            Cancel
          </button>

          <button type="submit" className="primary-button" disabled={saving}>
            {saving ? (
              <LoaderCircle size={15} className="animate-spin" />
            ) : (
              <Check size={15} />
            )}
            {editing ? "Save changes" : "Add contact"}
          </button>
        </div>
      </form>
    </DrawerShell>
  );
}

function FollowUpDrawer({
  form,
  contacts,
  saving,
  onChange,
  onClose,
  onSubmit,
}: {
  form: FollowUpForm;
  contacts: Contact[];
  saving: boolean;
  onChange: <K extends keyof FollowUpForm>(
    key: K,
    value: FollowUpForm[K],
  ) => void;
  onClose: () => void;
  onSubmit: (event: React.FormEvent<HTMLFormElement>) => void;
}) {
  return (
    <DrawerShell
      title="Schedule a follow-up"
      subtitle="Give the next conversation a clear time and purpose."
      onClose={onClose}
    >
      <form
        onSubmit={onSubmit}
        className="flex h-full min-h-0 flex-col overflow-hidden"
      >
        <div className="drawer-body min-h-0 flex-1 space-y-5 overflow-y-auto">
          <Field label="Contact" required>
            <select
              className="form-input"
              value={form.contactId}
              onChange={(event) => onChange("contactId", event.target.value)}
            >
              <option value="">Choose a contact</option>
              {contacts.map((contact) => (
                <option key={contact.id} value={contact.id}>
                  {contact.name} · {contact.company}
                </option>
              ))}
            </select>
          </Field>

          <Field label="What needs to happen?" required>
            <TextInput
              value={form.title}
              onChange={(value) => onChange("title", value)}
              placeholder="e.g. Send proposal and pricing"
            />
          </Field>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Date & time" required>
              <TextInput
                value={form.dueAt}
                onChange={(value) => onChange("dueAt", value)}
                type="datetime-local"
              />
            </Field>

            <Field label="Contact method">
              <select
                className="form-input"
                value={form.method}
                onChange={(event) => onChange("method", event.target.value)}
              >
                <option>Call</option>
                <option>WhatsApp</option>
                <option>Email</option>
                <option>Meeting</option>
              </select>
            </Field>
          </div>

          <Field label="Category">
            <select
              className="form-input"
              value={form.category}
              onChange={(event) => onChange("category", event.target.value)}
            >
              {followUpCategories.map((category) => (
                <option key={category}>{category}</option>
              ))}
            </select>
          </Field>

          <Field label="Discussion notes">
            <textarea
              className="form-input min-h-[100px] resize-y"
              value={form.notes}
              onChange={(event) => onChange("notes", event.target.value)}
              placeholder="What should you cover?"
            />
          </Field>
        </div>

        <div className="drawer-footer sticky bottom-0 z-20 mt-auto shrink-0 border-t border-gray-200 bg-white">
          <button type="button" className="secondary-button" onClick={onClose}>
            Cancel
          </button>

          <button type="submit" className="primary-button" disabled={saving}>
            {saving ? (
              <LoaderCircle size={15} className="animate-spin" />
            ) : (
              <CalendarDays size={15} />
            )}
            Schedule follow-up
          </button>
        </div>
      </form>
    </DrawerShell>
  );
}

function MeetingDrawer({
  form,
  editing,
  contacts,
  saving,
  onChange,
  onClose,
  onSubmit,
}: {
  form: MeetingForm;
  editing: boolean;
  contacts: Contact[];
  saving: boolean;
  onChange: <K extends keyof MeetingForm>(
    key: K,
    value: MeetingForm[K],
  ) => void;
  onClose: () => void;
  onSubmit: (event: React.FormEvent<HTMLFormElement>) => void;
}) {
  return (
    <DrawerShell
      title={editing ? "Edit meeting" : "Schedule a meeting"}
      subtitle={
        editing
          ? "Update the appointment or add the minutes."
          : "Put the conversation on the shared action calendar."
      }
      onClose={onClose}
    >
      <form
        onSubmit={onSubmit}
        className="flex h-full min-h-0 flex-col overflow-hidden"
      >
        <div className="drawer-body min-h-0 flex-1 space-y-5 overflow-y-auto">
          <Field label="Contact" required>
            <select
              className="form-input"
              value={form.contactId}
              onChange={(event) => onChange("contactId", event.target.value)}
            >
              <option value="">Choose a contact</option>
              {contacts.map((contact) => (
                <option key={contact.id} value={contact.id}>
                  {contact.name} · {contact.company}
                </option>
              ))}
            </select>
          </Field>

          <Field label="Meeting title" required>
            <TextInput
              value={form.title}
              onChange={(value) => onChange("title", value)}
              placeholder="e.g. Website discovery call"
            />
          </Field>

          <div className="grid gap-4 grid-cols-2">
            <Field label="Date & time" required>
              <TextInput
                value={form.scheduledAt}
                onChange={(value) => onChange("scheduledAt", value)}
                type="datetime-local"
              />
            </Field>

            <Field label="Duration">
              <select
                className="form-input"
                value={form.durationMinutes}
                onChange={(event) =>
                  onChange("durationMinutes", event.target.value)
                }
              >
                <option value="15">15 minutes</option>
                <option value="30">30 minutes</option>
                <option value="45">45 minutes</option>
                <option value="60">60 minutes</option>
                <option value="90">90 minutes</option>
              </select>
            </Field>
          </div>

          <div className="grid gap-4 grid-cols-2">
            <Field label="Meeting type">
              <select
                className="form-input"
                value={form.meetingType}
                onChange={(event) =>
                  onChange("meetingType", event.target.value)
                }
              >
                <option>Client call</option>
                <option>Discovery call</option>
                <option>Proposal review</option>
                <option>Coaching partnership</option>
                <option>Internal review</option>
                <option>Other</option>
              </select>
            </Field>

            <Field label="Status">
              <select
                className="form-input"
                value={form.status}
                onChange={(event) =>
                  onChange("status", event.target.value as Meeting["status"])
                }
              >
                <option>Scheduled</option>
                <option>Completed</option>
                <option>Cancelled</option>
              </select>
            </Field>
          </div>

          <Field label="Agenda">
            <textarea
              className="form-input min-h-[60px] resize-y"
              value={form.agenda}
              onChange={(event) => onChange("agenda", event.target.value)}
              placeholder="What do you want to cover?"
            />
          </Field>

          <Field label="Meeting minutes">
            <textarea
              className="form-input min-h-[100px] resize-y"
              value={form.minutes}
              onChange={(event) => onChange("minutes", event.target.value)}
              placeholder="Capture decisions, action items, and next steps after the meeting."
            />
          </Field>
        </div>

        <div className="drawer-footer sticky bottom-0 z-20 mt-auto shrink-0 border-t border-gray-200 bg-white">
          <button type="button" className="secondary-button" onClick={onClose}>
            Cancel
          </button>

          <button type="submit" className="primary-button" disabled={saving}>
            {saving ? (
              <LoaderCircle size={15} className="animate-spin" />
            ) : editing ? (
              <Check size={15} />
            ) : (
              <CalendarDays size={15} />
            )}
            {editing ? "Save meeting" : "Schedule meeting"}
          </button>
        </div>
      </form>
    </DrawerShell>
  );
}

function DetailDrawer({
  contact,
  activities,
  followUps,
  noteText,
  copied,
  onNoteChange,
  onAddNote,
  onClose,
  onEdit,
  onDelete,
  onOpenFollowUp,
  onOpenWhatsApp,
  onCopyMessage,
  onStatusChange,
}: {
  contact: Contact;
  activities: ActivityItem[];
  followUps: FollowUp[];
  noteText: string;
  copied: boolean;
  onNoteChange: (value: string) => void;
  onAddNote: () => void;
  onClose: () => void;
  onEdit: () => void;
  onDelete: () => void;
  onOpenFollowUp: () => void;
  onOpenWhatsApp: (contact: Contact) => void;
  onCopyMessage: (contact: Contact) => void;
  onStatusChange: (contact: Contact, status: string) => void;
}) {
  return (
    <DrawerShell
      title="Contact details"
      subtitle={workspaceLabel(contact.workspace)}
      onClose={onClose}
    >
      <div className="drawer-body">
        <div className="detail-hero">
          <div
            className={`avatar avatar-xl ${contact.workspace === "upskills" ? "avatar-green" : "avatar-purple"}`}
          >
            {initials(contact.name)}
          </div>
          <div className="min-w-0 flex-1">
            <h2 className="truncate text-xl font-semibold tracking-[-0.04em] text-[#2d2d39]">
              {contact.name}
            </h2>
            <p className="mt-1 truncate text-sm text-[#858690]">
              {contact.company}
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <span className={`status-badge ${statusClass(contact.status)}`}>
                {contact.status}
              </span>
              <span
                className={`interest-pill ${interestClass(contact.interest)}`}
              >
                <span className="h-1.5 w-1.5 rounded-full bg-current" />
                {contact.interest} interest
              </span>
            </div>
          </div>
          <button
            className="icon-button-sm"
            onClick={onEdit}
            aria-label="Edit contact"
          >
            <Pencil size={14} />
          </button>
        </div>
        <div className="quick-actions">
          <button onClick={() => window.open(`tel:${contact.phone}`, "_self")}>
            <Phone size={15} />
            <span>Call</span>
          </button>
          <button onClick={() => onOpenWhatsApp(contact)}>
            <MessageCircle size={15} />
            <span>WhatsApp</span>
          </button>
          <button
            onClick={() => window.open(`mailto:${contact.email}`, "_self")}
          >
            <Mail size={15} />
            <span>Email</span>
          </button>
          <button onClick={() => onOpenFollowUp()}>
            <CalendarDays size={15} />
            <span>Follow-up</span>
          </button>
        </div>
        <div className="detail-section">
          <div className="detail-section-heading">
            <span>Contact information</span>
            <MapPin size={14} />
          </div>
          <div className="detail-grid">
            <DetailValue label="Phone" value={contact.phone} />
            <DetailValue label="Email" value={contact.email} />
            <DetailValue label="City" value={contact.city} />
            <DetailValue
              label="Service"
              value={contact.service || contact.courses || "—"}
            />
          </div>
        </div>
        {contact.workspace === "upskills" ? (
          <div className="detail-section">
            <div className="detail-section-heading">
              <span>Partnership snapshot</span>
              <Handshake size={14} />
            </div>
            <div className="detail-grid">
              <DetailValue
                label="Students"
                value={contact.student_count?.toLocaleString("en-IN") ?? "—"}
              />
              <DetailValue
                label="Computer lab"
                value={
                  contact.lab_available === null
                    ? "—"
                    : contact.lab_available
                      ? "Available"
                      : "Not available"
                }
              />
              <DetailValue
                label="Commission"
                value={
                  contact.commission !== null ? `${contact.commission}%` : "—"
                }
              />
              <DetailValue
                label="Coupon code"
                value={contact.coupon_code || "—"}
              />
            </div>
          </div>
        ) : null}
        <div className="detail-section">
          <div className="detail-section-heading">
            <span>Next step</span>
            <Clock3 size={14} />
          </div>
          <div className="next-step-card">
            <div>
              <p className="text-sm font-semibold text-[#4c4c58]">
                {contact.next_follow_up
                  ? formatDate(contact.next_follow_up)
                  : "No date set"}
              </p>
              <p className="mt-1 text-xs text-[#9899a2]">
                Next scheduled follow-up
              </p>
            </div>
            <button className="text-button" onClick={onOpenFollowUp}>
              Schedule <ArrowUpRight size={13} />
            </button>
          </div>
        </div>
        <div className="detail-section">
          <div className="detail-section-heading">
            <span>Notes</span>
            <NotebookPen size={14} />
          </div>
          <p className="whitespace-pre-wrap text-xs leading-5 text-[#757681]">
            {contact.notes || "No notes added yet."}
          </p>
          <div className="mt-3 flex gap-2">
            <input
              className="form-input flex-1"
              value={noteText}
              onChange={(event) => onNoteChange(event.target.value)}
              placeholder="Add a timeline note..."
            />
            <button
              className="primary-icon-button"
              onClick={onAddNote}
              aria-label="Add note"
            >
              <Send size={14} />
            </button>
          </div>
        </div>
        <div className="detail-section">
          <div className="detail-section-heading">
            <span>Upcoming follow-ups</span>
            <ListTodo size={14} />
          </div>
          {followUps.length === 0 ? (
            <p className="text-xs text-[#9b9ca5]">No follow-ups scheduled.</p>
          ) : (
            <div className="space-y-2">
              {followUps.slice(0, 4).map((followUp) => (
                <div key={followUp.id} className="mini-follow-up">
                  <span
                    className={`h-2 w-2 rounded-full ${isOverdue(followUp.due_at, followUp.completed) ? "bg-[#d66056]" : followUp.completed ? "bg-[#52ae86]" : "bg-[#7540cd]"}`}
                  />
                  <span className="min-w-0 flex-1 truncate text-xs font-medium text-[#5b5c68]">
                    {followUp.title}
                  </span>
                  <span className="text-[10px] text-[#999aa3]">
                    {formatDateTime(followUp.due_at)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
        <div className="detail-section">
          <div className="detail-section-heading">
            <span>Activity timeline</span>
            <Activity size={14} />
          </div>
          {activities.length === 0 ? (
            <p className="text-xs text-[#9b9ca5]">No activity recorded yet.</p>
          ) : (
            <div className="space-y-1">
              {activities.map((activity) => (
                <ActivityRow key={activity.id} activity={activity} detailed />
              ))}
            </div>
          )}
        </div>
      </div>
      <div className="drawer-footer flex-wrap">
        <button
          className="secondary-button"
          onClick={() => onCopyMessage(contact)}
        >
          {copied ? <Check size={14} /> : <Copy size={14} />}
          {copied ? "Copied" : "Copy WhatsApp message"}
        </button>
        <button
          className="icon-button-sm ml-auto text-[#c45149]"
          onClick={onDelete}
          aria-label="Delete contact"
        >
          <Trash2 size={15} />
        </button>
      </div>
    </DrawerShell>
  );
}

function DetailValue({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#a1a2ab]">
        {label}
      </p>
      <p className="mt-1 truncate text-xs font-medium text-[#5c5d68]">
        {value || "—"}
      </p>
    </div>
  );
}

function DrawerShell({
  title,
  subtitle,
  onClose,
  children,
}: {
  title: string;
  subtitle: string;
  onClose: () => void;
  children: React.ReactNode;
}) {
  return (
    <>
      <button
        className="fixed inset-0 z-40 bg-[#1e1a2f]/30 backdrop-blur-[1px]"
        onClick={onClose}
        aria-label="Close panel"
      />
      <aside className="animate-slide-in fixed inset-y-0 right-0 z-50 flex w-full max-w-[560px] flex-col border-l border-[#e2e3e8] bg-white shadow-[-12px_0_40px_rgba(35,28,55,0.12)]">
        <div className="flex items-start gap-4 border-b border-[#eef0f3] px-6 py-5">
          <div className="min-w-0 flex-1">
            <p className="eyebrow">NextGen Desk</p>
            <h2 className="mt-1 text-xl font-semibold tracking-[-0.04em] text-[#2f2f3b]">
              {title}
            </h2>
            <p className="mt-1 text-xs text-[#94959f]">{subtitle}</p>
          </div>
          <button
            className="icon-button"
            onClick={onClose}
            aria-label="Close panel"
          >
            <X size={17} />
          </button>
        </div>
        {children}
      </aside>
    </>
  );
}
