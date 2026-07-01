import React, { useEffect, useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  Bell,
  ClipboardList,
  Gauge,
  LogOut,
  Megaphone,
  Plus,
  Settings,
  ShieldCheck,
  UserPlus,
  Wrench
} from "lucide-react";

import "./styles.css";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api";

function App() {
  const [auth, setAuth] = useState(() => {
    const saved = localStorage.getItem("smt_auth");
    return saved ? JSON.parse(saved) : null;
  });
  const [mode, setMode] = useState("login");
  const [activeView, setActiveView] = useState("dashboard");
  const [message, setMessage] = useState("");

  const api = useMemo(() => createApi(auth?.token), [auth?.token]);

  function saveAuth(nextAuth) {
    setAuth(nextAuth);
    localStorage.setItem("smt_auth", JSON.stringify(nextAuth));
    setActiveView("dashboard");
  }

  function logout() {
    setAuth(null);
    localStorage.removeItem("smt_auth");
    setMode("login");
  }

  if (!auth) {
    return (
      <AuthScreen
        mode={mode}
        setMode={setMode}
        setMessage={setMessage}
        message={message}
        onAuth={saveAuth}
      />
    );
  }

  const isAdmin = auth.user.role === "admin";

  return (
    <div className="appShell">
      <aside className="sidebar">
        <div className="brand">
          <Wrench size={24} />
          <div>
            <strong>Maintenance</strong>
            <span>Tracker</span>
          </div>
        </div>

        <nav className="navList">
          <NavButton
            icon={<Gauge size={18} />}
            label="Dashboard"
            active={activeView === "dashboard"}
            onClick={() => setActiveView("dashboard")}
          />
          <NavButton
            icon={<ClipboardList size={18} />}
            label={isAdmin ? "Complaints" : "My Complaints"}
            active={activeView === "complaints"}
            onClick={() => setActiveView("complaints")}
          />
          {!isAdmin && (
            <NavButton
              icon={<Plus size={18} />}
              label="Raise Complaint"
              active={activeView === "newComplaint"}
              onClick={() => setActiveView("newComplaint")}
            />
          )}
          <NavButton
            icon={<Megaphone size={18} />}
            label="Notices"
            active={activeView === "notices"}
            onClick={() => setActiveView("notices")}
          />
          {isAdmin && (
            <NavButton
              icon={<Settings size={18} />}
              label="Settings"
              active={activeView === "settings"}
              onClick={() => setActiveView("settings")}
            />
          )}
        </nav>

        <button className="logoutButton" onClick={logout}>
          <LogOut size={18} />
          Logout
        </button>
      </aside>

      <main className="content">
        <header className="topbar">
          <div>
            <p className="eyebrow">{isAdmin ? "Admin Workspace" : "Resident Portal"}</p>
            <h1>{viewTitle(activeView, isAdmin)}</h1>
          </div>
          <div className="userBadge">
            {isAdmin ? <ShieldCheck size={18} /> : <UserPlus size={18} />}
            <span>{auth.user.name}</span>
          </div>
        </header>

        {activeView === "dashboard" && (
          isAdmin ? <AdminDashboard api={api} /> : <ResidentDashboard api={api} />
        )}
        {activeView === "complaints" && (
          isAdmin ? <AdminComplaints api={api} /> : <ResidentComplaints api={api} />
        )}
        {activeView === "newComplaint" && <NewComplaint api={api} onDone={() => setActiveView("complaints")} />}
        {activeView === "notices" && <Notices api={api} isAdmin={isAdmin} />}
        {activeView === "settings" && isAdmin && <AdminSettings api={api} />}
      </main>
    </div>
  );
}

function createApi(token) {
  async function request(path, options = {}) {
    const headers = new Headers(options.headers || {});

    if (!(options.body instanceof FormData)) {
      headers.set("Content-Type", "application/json");
    }
    if (token) headers.set("Authorization", `Bearer ${token}`);

    const response = await fetch(`${API_BASE_URL}${path}`, {
      ...options,
      headers
    });
    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      throw new Error(data.message || "Request failed");
    }

    return data;
  }

  return {
    register: (body) => request("/auth/register", { method: "POST", body: JSON.stringify(body) }),
    login: (body) => request("/auth/login", { method: "POST", body: JSON.stringify(body) }),
    myComplaints: () => request("/complaints/my"),
    createComplaint: (formData) => request("/complaints", { method: "POST", body: formData }),
    complaint: (id) => request(`/complaints/${id}`),
    adminComplaints: (params) => request(`/admin/complaints?${new URLSearchParams(clean(params))}`),
    updateStatus: (id, body) => request(`/admin/complaints/${id}/status`, { method: "PATCH", body: JSON.stringify(body) }),
    updatePriority: (id, body) => request(`/admin/complaints/${id}/priority`, { method: "PATCH", body: JSON.stringify(body) }),
    notices: () => request("/notices"),
    createNotice: (body) => request("/admin/notices", { method: "POST", body: JSON.stringify(body) }),
    dashboard: () => request("/admin/dashboard"),
    settings: () => request("/admin/settings"),
    updateSettings: (body) => request("/admin/settings", { method: "PATCH", body: JSON.stringify(body) })
  };
}

function clean(values) {
  return Object.fromEntries(Object.entries(values).filter(([, value]) => value));
}

function AuthScreen({ mode, setMode, onAuth, message, setMessage }) {
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const api = useMemo(() => createApi(), []);

  async function submit(event) {
    event.preventDefault();
    setLoading(true);
    setMessage("");

    try {
      const data = mode === "register"
        ? await api.register(form)
        : await api.login({ email: form.email, password: form.password });
      onAuth(data);
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="authLayout">
      <section className="authPanel">
        <div className="brand large">
          <Wrench size={30} />
          <div>
            <strong>Society Maintenance Tracker</strong>
            <span>Complaints, notices, and accountability in one place</span>
          </div>
        </div>

        <div className="segmented">
          <button className={mode === "login" ? "active" : ""} onClick={() => setMode("login")}>Login</button>
          <button className={mode === "register" ? "active" : ""} onClick={() => setMode("register")}>Register</button>
        </div>

        <form className="form" onSubmit={submit}>
          {mode === "register" && (
            <label>
              Name
              <input value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} required />
            </label>
          )}
          <label>
            Email
            <input type="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} required />
          </label>
          <label>
            Password
            <input type="password" value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} required minLength={8} />
          </label>
          {message && <p className="errorText">{message}</p>}
          <button className="primaryButton" disabled={loading}>
            {loading ? "Please wait..." : mode === "register" ? "Create Account" : "Login"}
          </button>
        </form>
      </section>
    </main>
  );
}

function NavButton({ icon, label, active, onClick }) {
  return (
    <button className={`navButton ${active ? "active" : ""}`} onClick={onClick}>
      {icon}
      <span>{label}</span>
    </button>
  );
}

function viewTitle(view, isAdmin) {
  const titles = {
    dashboard: isAdmin ? "Dashboard" : "Resident Overview",
    complaints: isAdmin ? "Complaint Management" : "My Complaints",
    newComplaint: "Raise Complaint",
    notices: "Notice Board",
    settings: "Overdue Settings"
  };
  return titles[view] || "Dashboard";
}

function ResidentDashboard({ api }) {
  const { data, loading, error } = useLoad(() => api.myComplaints(), []);
  const complaints = data?.complaints || [];
  const open = complaints.filter((item) => item.status !== "Resolved").length;
  const resolved = complaints.filter((item) => item.status === "Resolved").length;

  return (
    <div className="grid two">
      <Metric label="Total complaints" value={complaints.length} />
      <Metric label="Open or in progress" value={open} />
      <Metric label="Resolved" value={resolved} />
      <StatusBox loading={loading} error={error} empty={!loading && !complaints.length} />
    </div>
  );
}

function AdminDashboard({ api }) {
  const { data, loading, error } = useLoad(() => api.dashboard(), []);
  const dashboard = data?.dashboard;

  if (loading || error) return <StatusBox loading={loading} error={error} />;

  return (
    <div className="grid two">
      <Metric label="Overdue complaints" value={dashboard.overdueCount} tone="danger" />
      <section className="panel">
        <h2>By Status</h2>
        <DataList rows={dashboard.byStatus} labelKey="status" />
      </section>
      <section className="panel">
        <h2>By Category</h2>
        <DataList rows={dashboard.byCategory} labelKey="category" />
      </section>
    </div>
  );
}

function ResidentComplaints({ api }) {
  const { data, loading, error, reload } = useLoad(() => api.myComplaints(), []);

  return (
    <section className="panel">
      <div className="panelHeader">
        <h2>Complaint History</h2>
        <button className="secondaryButton" onClick={reload}>Refresh</button>
      </div>
      <StatusBox loading={loading} error={error} empty={!loading && !data?.complaints?.length} />
      <div className="list">
        {(data?.complaints || []).map((complaint) => (
          <ComplaintCard key={complaint.id} complaint={complaint} showHistory />
        ))}
      </div>
    </section>
  );
}

function NewComplaint({ api, onDone }) {
  const [form, setForm] = useState({ category: "", description: "", photo: null });
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setLoading(true);
    setMessage("");

    const formData = new FormData();
    formData.set("category", form.category);
    formData.set("description", form.description);
    if (form.photo) formData.set("photo", form.photo);

    try {
      await api.createComplaint(formData);
      onDone();
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="panel narrow">
      <h2>New Complaint</h2>
      <form className="form" onSubmit={submit}>
        <label>
          Category
          <input value={form.category} onChange={(event) => setForm({ ...form, category: event.target.value })} placeholder="Plumbing, lift, electrical..." required />
        </label>
        <label>
          Description
          <textarea value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} rows={6} required />
        </label>
        <label>
          Photo
          <input type="file" accept="image/*" onChange={(event) => setForm({ ...form, photo: event.target.files[0] })} />
        </label>
        {message && <p className="errorText">{message}</p>}
        <button className="primaryButton" disabled={loading}>{loading ? "Submitting..." : "Submit Complaint"}</button>
      </form>
    </section>
  );
}

function AdminComplaints({ api }) {
  const [filters, setFilters] = useState({ category: "", status: "", dateFrom: "", dateTo: "" });
  const [selected, setSelected] = useState(null);
  const { data, loading, error, reload } = useLoad(() => api.adminComplaints(filters), [JSON.stringify(filters)]);

  return (
    <div className="grid adminGrid">
      <section className="panel">
        <div className="panelHeader">
          <h2>All Complaints</h2>
          <button className="secondaryButton" onClick={reload}>Refresh</button>
        </div>
        <div className="filters">
          <input placeholder="Category" value={filters.category} onChange={(event) => setFilters({ ...filters, category: event.target.value })} />
          <select value={filters.status} onChange={(event) => setFilters({ ...filters, status: event.target.value })}>
            <option value="">All statuses</option>
            <option>Open</option>
            <option>In Progress</option>
            <option>Resolved</option>
          </select>
          <input type="date" value={filters.dateFrom} onChange={(event) => setFilters({ ...filters, dateFrom: event.target.value })} />
          <input type="date" value={filters.dateTo} onChange={(event) => setFilters({ ...filters, dateTo: event.target.value })} />
        </div>
        <StatusBox loading={loading} error={error} empty={!loading && !data?.complaints?.length} />
        <div className="list">
          {(data?.complaints || []).map((complaint) => (
            <button className="unstyled" key={complaint.id} onClick={() => setSelected(complaint)}>
              <ComplaintCard complaint={complaint} />
            </button>
          ))}
        </div>
      </section>
      <AdminComplaintEditor api={api} complaint={selected} onSaved={reload} />
    </div>
  );
}

function AdminComplaintEditor({ api, complaint, onSaved }) {
  const [status, setStatus] = useState("Open");
  const [priority, setPriority] = useState("Medium");
  const [note, setNote] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (complaint) {
      setStatus(complaint.status);
      setPriority(complaint.priority);
      setNote("");
      setMessage("");
    }
  }, [complaint]);

  if (!complaint) {
    return (
      <section className="panel">
        <h2>Selected Complaint</h2>
        <p className="muted">Choose a complaint to update status or priority.</p>
      </section>
    );
  }

  async function savePriority() {
    setMessage("");
    try {
      await api.updatePriority(complaint.id, { priority });
      setMessage("Priority updated.");
      onSaved();
    } catch (error) {
      setMessage(error.message);
    }
  }

  async function saveStatus() {
    setMessage("");
    try {
      await api.updateStatus(complaint.id, { status, note });
      setMessage("Status updated and history recorded.");
      onSaved();
    } catch (error) {
      setMessage(error.message);
    }
  }

  return (
    <section className="panel">
      <h2>Selected Complaint</h2>
      <div className="detailBlock">
        <strong>{complaint.category}</strong>
        <p>{complaint.description}</p>
        <p className="muted">{complaint.resident_name} · {complaint.resident_email}</p>
      </div>
      <label>
        Priority
        <select value={priority} onChange={(event) => setPriority(event.target.value)}>
          <option>Low</option>
          <option>Medium</option>
          <option>High</option>
        </select>
      </label>
      <button className="secondaryButton" onClick={savePriority}>Update Priority</button>
      <label>
        Status
        <select value={status} onChange={(event) => setStatus(event.target.value)}>
          <option>Open</option>
          <option>In Progress</option>
          <option>Resolved</option>
        </select>
      </label>
      <label>
        Note
        <textarea value={note} onChange={(event) => setNote(event.target.value)} rows={4} />
      </label>
      <button className="primaryButton" onClick={saveStatus}>Update Status</button>
      {message && <p className="infoText">{message}</p>}
    </section>
  );
}

function Notices({ api, isAdmin }) {
  const { data, loading, error, reload } = useLoad(() => api.notices(), []);

  return (
    <div className="grid two">
      {isAdmin && <NoticeForm api={api} onDone={reload} />}
      <section className="panel">
        <div className="panelHeader">
          <h2>Notice Board</h2>
          <button className="secondaryButton" onClick={reload}>Refresh</button>
        </div>
        <StatusBox loading={loading} error={error} empty={!loading && !data?.notices?.length} />
        <div className="list">
          {(data?.notices || []).map((notice) => (
            <article className="notice" key={notice.id}>
              <div className="noticeTitle">
                {notice.is_important && <Bell size={16} />}
                <strong>{notice.title}</strong>
              </div>
              <p>{notice.message}</p>
              <span>{formatDate(notice.created_at)}</span>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}

function NoticeForm({ api, onDone }) {
  const [form, setForm] = useState({ title: "", message: "", isImportant: false });
  const [message, setMessage] = useState("");

  async function submit(event) {
    event.preventDefault();
    setMessage("");
    try {
      await api.createNotice(form);
      setForm({ title: "", message: "", isImportant: false });
      onDone();
    } catch (error) {
      setMessage(error.message);
    }
  }

  return (
    <section className="panel">
      <h2>Post Notice</h2>
      <form className="form" onSubmit={submit}>
        <label>
          Title
          <input value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} required />
        </label>
        <label>
          Message
          <textarea rows={5} value={form.message} onChange={(event) => setForm({ ...form, message: event.target.value })} required />
        </label>
        <label className="checkRow">
          <input type="checkbox" checked={form.isImportant} onChange={(event) => setForm({ ...form, isImportant: event.target.checked })} />
          Mark important
        </label>
        <button className="primaryButton">Post Notice</button>
        {message && <p className="errorText">{message}</p>}
      </form>
    </section>
  );
}

function AdminSettings({ api }) {
  const { data, loading, error, reload } = useLoad(() => api.settings(), []);
  const [days, setDays] = useState(7);
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (data?.settings?.overdue_threshold_days) {
      setDays(data.settings.overdue_threshold_days);
    }
  }, [data]);

  async function save(event) {
    event.preventDefault();
    setMessage("");
    try {
      await api.updateSettings({ overdueThresholdDays: Number(days) });
      setMessage("Settings updated.");
      reload();
    } catch (error) {
      setMessage(error.message);
    }
  }

  return (
    <section className="panel narrow">
      <h2>Overdue Threshold</h2>
      <StatusBox loading={loading} error={error} />
      <form className="form" onSubmit={save}>
        <label>
          Days before a complaint is overdue
          <input type="number" min="1" max="365" value={days} onChange={(event) => setDays(event.target.value)} />
        </label>
        <button className="primaryButton">Save Settings</button>
        {message && <p className="infoText">{message}</p>}
      </form>
    </section>
  );
}

function ComplaintCard({ complaint, showHistory = false }) {
  return (
    <article className={`complaintCard ${complaint.is_overdue ? "overdue" : ""}`}>
      <div className="cardTop">
        <strong>{complaint.category}</strong>
        <div className="badges">
          {complaint.is_overdue && <span className="badge danger">Overdue</span>}
          <span className="badge">{complaint.status}</span>
          <span className="badge">{complaint.priority}</span>
        </div>
      </div>
      <p>{complaint.description}</p>
      {complaint.photo_url && <img src={complaint.photo_url} alt="Complaint evidence" />}
      <span className="muted">{formatDate(complaint.created_at)}</span>
      {showHistory && Boolean(complaint.history?.length) && (
        <ol className="history">
          {complaint.history.map((item) => (
            <li key={item.id || item.created_at}>
              <span>{item.new_status || item.newStatus}</span>
              <small>{item.note}</small>
            </li>
          ))}
        </ol>
      )}
    </article>
  );
}

function Metric({ label, value, tone }) {
  return (
    <section className={`metric ${tone || ""}`}>
      <span>{label}</span>
      <strong>{value}</strong>
    </section>
  );
}

function DataList({ rows, labelKey }) {
  if (!rows.length) return <p className="muted">No data yet.</p>;

  return (
    <div className="dataList">
      {rows.map((row) => (
        <div key={row[labelKey]}>
          <span>{row[labelKey]}</span>
          <strong>{row.count}</strong>
        </div>
      ))}
    </div>
  );
}

function StatusBox({ loading, error, empty }) {
  if (loading) return <p className="muted">Loading...</p>;
  if (error) return <p className="errorText">{error}</p>;
  if (empty) return <p className="muted">No records found.</p>;
  return null;
}

function useLoad(loader, deps) {
  const [state, setState] = useState({ data: null, loading: true, error: "" });

  async function load() {
    setState((current) => ({ ...current, loading: true, error: "" }));
    try {
      const data = await loader();
      setState({ data, loading: false, error: "" });
    } catch (error) {
      setState({ data: null, loading: false, error: error.message });
    }
  }

  useEffect(() => {
    load();
  }, deps);

  return { ...state, reload: load };
}

function formatDate(value) {
  if (!value) return "";
  return new Intl.DateTimeFormat("en-IN", {
    dateStyle: "medium",
    timeStyle: "short"
  }).format(new Date(value));
}

createRoot(document.getElementById("root")).render(<App />);
