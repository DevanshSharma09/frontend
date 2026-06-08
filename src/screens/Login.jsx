import { useContext, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "../config/axios";
import { UserContext } from "../context/user.context";
import SeamlessVideoBackdrop from "../components/SeamlessVideoBackdrop";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const { setUser } = useContext(UserContext);
  const navigate = useNavigate();

  function submitHandler(e) {
    e.preventDefault();
    setLoading(true);
    setError("");

    axios
      .post("/users/login", { email, password })
      .then((res) => {
        localStorage.setItem("token", res.data.token);
        setUser(res.data.user);
        navigate("/workspace", { replace: true });
      })
      .catch((err) => {
        setError(err.response?.data?.error || err.response?.data || "Could not sign in");
      })
      .finally(() => {
        setLoading(false);
      });
  }

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#050505] font-body text-white">
      <SeamlessVideoBackdrop src="/soen-hero.mp4" className="z-0 opacity-80" videoClassName="scale-110" />
      <div className="absolute inset-0 z-[1] bg-[radial-gradient(circle_at_18%_18%,rgba(255,255,255,0.18),transparent_24%),linear-gradient(115deg,rgba(0,0,0,0.92)_0%,rgba(0,0,0,0.66)_42%,rgba(0,0,0,0.28)_100%)]" />
      <div className="absolute inset-x-0 top-0 z-[2] h-px bg-gradient-to-r from-transparent via-white/50 to-transparent" />
      <div className="absolute bottom-10 left-10 z-[2] hidden h-40 w-40 rounded-full border border-white/15 md:block" />
      <div className="absolute right-10 top-24 z-[2] hidden h-64 w-64 rounded-full border border-white/10 md:block" />

      <div className="relative z-10 flex min-h-screen items-center justify-center px-5 py-8">
        <section className="grid w-full max-w-6xl overflow-hidden rounded-[28px] border border-white/15 bg-white/[0.08] quiet-glow backdrop-blur-2xl lg:grid-cols-[1fr_0.82fr]">
          <div className="hidden min-h-[620px] flex-col justify-between border-r border-white/10 p-10 lg:flex">
            <button
              type="button"
              onClick={() => navigate("/")}
              className="w-fit text-xs uppercase tracking-[0.36em] text-white/55 transition hover:text-white"
            >
              Back to SOEN
            </button>

            <div>
              <p className="text-xs uppercase tracking-[0.46em] text-white/45">Collaborative OS</p>
              <h1 className="mt-6 max-w-xl font-display text-7xl font-normal leading-[0.92]">
                Enter the quiet room where ideas become software.
              </h1>
            </div>

            <div className="grid grid-cols-3 gap-3 text-xs text-white/48">
              {["Rooms", "AI Build", "Live Preview"].map((item) => (
                <div key={item} className="border-t border-white/15 pt-4">
                  {item}
                </div>
              ))}
            </div>
          </div>

          <form onSubmit={submitHandler} className="flex min-h-[620px] flex-col justify-center p-7 sm:p-10">
            <button
              type="button"
              onClick={() => navigate("/")}
              className="mb-10 w-fit text-xs uppercase tracking-[0.34em] text-white/55 transition hover:text-white lg:hidden"
            >
              Back to SOEN
            </button>

            <p className="text-xs uppercase tracking-[0.42em] text-white/45">Sign in</p>
            <h2 className="mt-4 font-display text-5xl font-normal leading-none sm:text-6xl">Welcome back.</h2>
            <p className="mt-5 max-w-sm text-sm leading-6 text-white/55">
              Continue to your SOEN collaborator workspace with projects, teammates, AI output, and
              previews ready in one place.
            </p>

            <div className="mt-10 space-y-4">
              <label className="block">
                <span className="text-xs uppercase tracking-[0.24em] text-white/45">Email</span>
                <input
                  id="login-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="mt-2 h-12 w-full rounded-full border border-white/15 bg-black/35 px-5 text-sm text-white outline-none transition placeholder:text-white/25 focus:border-white/60"
                  placeholder="you@soen.dev"
                  autoComplete="email"
                  required
                />
              </label>

              <label className="block">
                <span className="text-xs uppercase tracking-[0.24em] text-white/45">Password</span>
                <input
                  id="login-password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="mt-2 h-12 w-full rounded-full border border-white/15 bg-black/35 px-5 text-sm text-white outline-none transition placeholder:text-white/25 focus:border-white/60"
                  placeholder="Enter password"
                  autoComplete="current-password"
                  required
                />
              </label>
            </div>

            {error && <p className="mt-4 text-sm text-red-200">{error}</p>}

            <button
              id="login-submit-btn"
              type="submit"
              disabled={loading}
              className="mt-7 h-13 rounded-full bg-white px-8 text-sm font-semibold text-black transition hover:scale-[1.02] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Signing in..." : "Enter Workspace"}
            </button>

            <p className="mt-6 text-center text-sm text-white/48">
              New to SOEN?{" "}
              <button
                type="button"
                onClick={() => navigate("/register")}
                className="font-medium text-white transition hover:text-white/75"
              >
                Create an account
              </button>
            </p>
          </form>
        </section>
      </div>
    </main>
  );
};

export default Login;

