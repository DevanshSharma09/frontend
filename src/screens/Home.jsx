import React, { useContext, useEffect, useMemo, useState } from "react";
import { UserContext } from "../context/user.context";
import axios from "../config/axios";
import { useNavigate } from "react-router-dom";

const themeOptions = [
  { value: "system", label: "System theme", icon: "ri-computer-line" },
  { value: "light", label: "Light", icon: "ri-sun-line" },
  { value: "dark", label: "Dark", icon: "ri-moon-line" },
];

const getSystemTheme = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";

const getStoredTheme = () => {
  if (typeof window === "undefined") return "dark";
  return localStorage.getItem("soen-workspace-theme") || "dark";
};

const Home = () => {
  const { user, setUser } = useContext(UserContext);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [projectName, setProjectName] = useState("");
  const [projects, setProjects] = useState([]);
  const [isCreating, setIsCreating] = useState(false);
  const [error, setError] = useState("");
  const [themePreference, setThemePreference] = useState(getStoredTheme);
  const [systemTheme, setSystemTheme] = useState(getSystemTheme);

  const navigate = useNavigate();

  const totalCollaborators = useMemo(
    () =>
      projects.reduce((count, currentProject) => {
        return count + (currentProject.users?.length || 0);
      }, 0),
    [projects]
  );

  const activeTheme = themePreference === "system" ? systemTheme : themePreference;
  const isDark = activeTheme === "dark";

  const theme = {
    page: isDark ? "bg-[#030005] text-white" : "bg-[#f4f1eb] text-zinc-950",
    border: isDark ? "border-white/12" : "border-black/10",
    softBorder: isDark ? "border-white/10" : "border-black/10",
    panel: isDark ? "bg-white/[0.045]" : "bg-white/70",
    panelStrong: isDark ? "bg-black/40" : "bg-white/95",
    muted: isDark ? "text-white/48" : "text-zinc-500",
    textSoft: isDark ? "text-white/62" : "text-zinc-600",
    button: isDark ? "bg-white text-black hover:bg-white/90" : "bg-zinc-950 text-white hover:bg-zinc-800",
    ghost: isDark
      ? "border-white/18 text-white/68 hover:border-white/50 hover:text-white"
      : "border-black/15 text-zinc-600 hover:border-black/40 hover:text-zinc-950",
    selected: isDark ? "bg-white text-black" : "bg-zinc-950 text-white",
    idle: isDark ? "text-white/45 hover:text-white" : "text-zinc-500 hover:text-zinc-950",
    input: isDark
      ? "border-white/15 bg-black/35 text-white placeholder:text-white/25 focus:border-white/55"
      : "border-black/15 bg-white text-zinc-950 placeholder:text-zinc-400 focus:border-zinc-950",
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    setUser(null);
    navigate("/login", { replace: true });
  };

  function createProject(e) {
    e.preventDefault();

    const name = projectName.trim();
    if (!name) return;

    setIsCreating(true);
    setError("");

    axios
      .post("/projects/create", { name })
      .then((res) => {
        setProjects((prev) => [...prev, res.data]);
        setProjectName("");
        setIsModalOpen(false);
      })
      .catch((err) => {
        setError(err.response?.data?.error || err.response?.data || "Could not create project");
      })
      .finally(() => {
        setIsCreating(false);
      });
  }

  useEffect(() => {
    axios
      .get("/projects/all")
      .then((res) => {
        setProjects(res.data.projects || []);
      })
      .catch((err) => {
        setError(err.response?.data?.error || "Could not load projects");
      });
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return undefined;

    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const syncSystemTheme = () => setSystemTheme(media.matches ? "dark" : "light");

    syncSystemTheme();
    media.addEventListener("change", syncSystemTheme);

    return () => media.removeEventListener("change", syncSystemTheme);
  }, []);

  useEffect(() => {
    localStorage.setItem("soen-workspace-theme", themePreference);
  }, [themePreference]);

  return (
    <main className={`relative min-h-screen overflow-hidden font-body transition-colors duration-300 ${theme.page}`}>
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(255,255,255,0.12),transparent_34%),linear-gradient(135deg,rgba(126,34,206,0.08),transparent_38%),linear-gradient(90deg,rgba(127,29,29,0.18),transparent_55%)]" />
      <div className="pointer-events-none absolute left-0 right-0 top-28 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent" />

      <div className="relative z-10 mx-auto flex min-h-screen w-full max-w-7xl flex-col px-5 py-5 sm:px-8">
        <header className={`flex min-h-20 flex-col gap-4 border-b pb-5 sm:flex-row sm:items-center sm:justify-between ${theme.border}`}>
          <div>
            <p className={`text-xs uppercase tracking-[0.36em] ${theme.muted}`}>SOEN workspace</p>
            <h1 className="mt-2 font-display text-5xl font-normal leading-none sm:text-6xl">
              Collaboration Index
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-3 sm:justify-end">
            <div className={`flex rounded-full border p-1 ${theme.softBorder} ${theme.panel}`}>
              {themeOptions.map((option) => {
                const isSelected = themePreference === option.value;

                return (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => setThemePreference(option.value)}
                    className={`inline-flex h-8 items-center gap-1.5 rounded-full px-3 text-xs font-medium transition ${
                      isSelected ? theme.selected : theme.idle
                    }`}
                    title={option.label}
                  >
                    <i className={option.icon} />
                    <span className={option.value === "system" ? "hidden lg:inline" : ""}>
                      {option.label}
                    </span>
                  </button>
                );
              })}
            </div>

            <button
              onClick={() => setIsModalOpen(true)}
              className={`inline-flex h-10 items-center rounded-full px-5 text-sm font-medium transition ${theme.button}`}
            >
              New Project
            </button>
            <button
              onClick={handleLogout}
              className={`inline-flex h-10 items-center rounded-full border px-5 text-sm transition ${theme.ghost}`}
            >
              Logout
            </button>
          </div>
        </header>

        <section className="grid gap-5 py-8 lg:grid-cols-[1.1fr_0.9fr]">
          <div className={`min-h-72 border p-6 backdrop-blur-xl ${theme.border} ${theme.panel}`}>
            <div className="flex items-start justify-between gap-6">
              <div>
                <p className={`text-xs uppercase tracking-[0.34em] ${theme.muted}`}>
                  Active session
                </p>
                <h2 className="mt-5 max-w-2xl font-display text-6xl font-normal leading-[0.9] sm:text-7xl">
                  Select a room and continue building.
                </h2>
              </div>
              <div className={`hidden text-right text-sm ${theme.muted} md:block`}>
                <p>{user?.email || "Signed in"}</p>
                <p className="mt-2">Realtime ready</p>
              </div>
            </div>

            <div className="mt-12 grid gap-3 sm:grid-cols-3">
              {[
                ["Projects", projects.length],
                ["Collaborators", totalCollaborators],
                ["Status", "Online"],
              ].map(([label, value]) => (
                <div key={label} className={`border-t pt-4 ${theme.softBorder}`}>
                  <p className={`text-xs uppercase tracking-[0.24em] ${theme.muted}`}>{label}</p>
                  <p className="mt-3 font-display text-4xl font-normal">{value}</p>
                </div>
              ))}
            </div>
          </div>

          <button
            onClick={() => setIsModalOpen(true)}
            className={`group min-h-72 border p-6 text-left backdrop-blur-xl transition hover:-translate-y-1 ${theme.border} ${theme.panelStrong}`}
          >
            <div className="flex h-full flex-col justify-between">
              <div className="flex items-center justify-between">
                <span className={`text-xs uppercase tracking-[0.34em] ${theme.muted}`}>
                  Create
                </span>
                <span className="font-display text-5xl leading-none transition group-hover:rotate-45">+</span>
              </div>
              <div>
                <h3 className="font-display text-5xl font-normal leading-none">New Project</h3>
                <p className={`mt-5 max-w-sm text-sm leading-6 ${theme.textSoft}`}>
                  Open a fresh collaboration stage for code, AI output, chat, and preview work.
                </p>
              </div>
            </div>
          </button>
        </section>

        {error && (
          <div className="mb-5 border border-red-300/25 bg-red-500/10 px-4 py-3 text-sm text-red-200">
            {typeof error === "string" ? error : "Something went wrong"}
          </div>
        )}

        <section className="pb-12">
          <div className={`mb-4 flex items-center justify-between border-b pb-4 ${theme.border}`}>
            <p className={`text-xs uppercase tracking-[0.34em] ${theme.muted}`}>Rooms</p>
            <p className={`text-sm ${theme.muted}`}>{projects.length} total</p>
          </div>

          <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
            {projects.map((project, index) => (
              <button
                key={project._id}
                onClick={() => {
                  navigate("/project", {
                    state: { project },
                  });
                }}
                className={`group min-h-48 border p-5 text-left backdrop-blur-xl transition hover:-translate-y-1 ${theme.border} ${theme.panel}`}
              >
                <div className="flex h-full flex-col justify-between">
                  <div className="flex items-start justify-between gap-3">
                    <span className={`font-display text-5xl leading-none ${theme.muted}`}>
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span className={`inline-flex h-9 w-9 items-center justify-center rounded-full border transition group-hover:translate-x-1 ${theme.ghost}`}>
                      <i className="ri-arrow-right-line" />
                    </span>
                  </div>
                  <div>
                    <h3 className="truncate font-display text-4xl font-normal capitalize leading-none">
                      {project.name}
                    </h3>
                    <p className={`mt-4 text-sm ${theme.textSoft}`}>
                      {project.users?.length || 0} collaborator{project.users?.length === 1 ? "" : "s"}
                    </p>
                  </div>
                </div>
              </button>
            ))}

            {projects.length === 0 && (
              <div className={`border border-dashed p-8 text-sm ${theme.border} ${theme.textSoft}`}>
                No rooms yet. Create your first project to open a workspace.
              </div>
            )}
          </div>
        </section>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-4 backdrop-blur-sm">
          <div className={`w-full max-w-md border shadow-2xl ${theme.border} ${theme.panelStrong}`}>
            <header className={`flex items-center justify-between border-b px-5 py-4 ${theme.border}`}>
              <div>
                <h2 className="font-display text-3xl font-normal">New Project</h2>
                <p className={`text-sm ${theme.muted}`}>Name it before opening the workspace.</p>
              </div>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className={`flex h-9 w-9 items-center justify-center rounded-full transition ${theme.idle}`}
              >
                <i className="ri-close-line text-xl" />
              </button>
            </header>

            <form onSubmit={createProject} className="space-y-4 px-5 py-5">
              <label className="block">
                <span className={`text-xs uppercase tracking-[0.24em] ${theme.muted}`}>
                  Project name
                </span>
                <input
                  onChange={(e) => setProjectName(e.target.value)}
                  value={projectName}
                  type="text"
                  className={`mt-2 h-12 w-full rounded-full border px-4 text-sm outline-none transition ${theme.input}`}
                  required
                  autoFocus
                />
              </label>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  className={`h-10 rounded-full border px-4 text-sm font-medium transition ${theme.ghost}`}
                  onClick={() => setIsModalOpen(false)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isCreating}
                  className={`h-10 rounded-full px-5 text-sm font-medium transition disabled:cursor-not-allowed disabled:opacity-60 ${theme.button}`}
                >
                  {isCreating ? "Creating..." : "Create"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  );
};

export default Home;

