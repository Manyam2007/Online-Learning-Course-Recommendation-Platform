
import { useState } from "react";
import { GraduationCap, Eye, EyeOff, ArrowRight, LockKeyhole, Mail, User, Sparkles } from "lucide-react";
import "./Login.css";

export default function Login({ onLogin }) {
  const [mode, setMode] = useState("login");
  const [showPassword, setShowPassword] = useState(false);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const [form, setForm] = useState({ name: "", email: "", password: "", confirm: "" });
  const [error, setError] = useState("");

  const update = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setError("");
  };

  const handleMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;
    setTilt({ x: (0.5 - y) * 9, y: (x - 0.5) * 10 });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const email = form.email.trim().toLowerCase();

    if (!email || !form.password) {
      setError("Please enter your email and password.");
      return;
    }

    if (mode === "signup") {
      if (!form.name.trim()) {
        setError("Please enter your full name.");
        return;
      }
      if (form.password.length < 6) {
        setError("Password must contain at least 6 characters.");
        return;
      }
      if (form.password !== form.confirm) {
        setError("Passwords do not match.");
        return;
      }

      const users = JSON.parse(localStorage.getItem("learnhub_users") || "[]");
      if (users.some((u) => u.email === email)) {
        setError("An account with this email already exists. Please log in.");
        return;
      }

      const user = { name: form.name.trim(), email, password: form.password };
      localStorage.setItem("learnhub_users", JSON.stringify([...users, user]));
      onLogin({ name: user.name, email: user.email });
      return;
    }

    const users = JSON.parse(localStorage.getItem("learnhub_users") || "[]");
    const user = users.find((u) => u.email === email && u.password === form.password);

    if (!user) {
      setError("Invalid email or password. Please try again or create an account.");
      return;
    }

    onLogin({ name: user.name, email: user.email });
  };

  return (
    <main className="login-scene">
      <div className="login-glow login-glow-one" />
      <div className="login-glow login-glow-two" />
      <div className="login-grid" />

      <header className="login-brand">
        <div className="brand-symbol"><GraduationCap size={25} /></div>
        <span>Learn<span className="brand-gold">Hub</span></span>
      </header>

      <section className="login-layout">
        <div className="login-intro">
          <div className="intro-tag"><Sparkles size={14} /> YOUR NEXT CHAPTER STARTS HERE</div>
          <h1>Learn beyond<br />your <span>limits.</span></h1>
          <p>Build real skills. Discover new possibilities. Make every learning moment count.</p>
          <div className="intro-stats">
            <div><strong>10K+</strong><small>Learning minds</small></div>
            <i />
            <div><strong>500+</strong><small>Expert courses</small></div>
            <i />
            <div><strong>24/7</strong><small>Learn anytime</small></div>
          </div>
          <div className="floating-orbit orbit-one" />
          <div className="floating-orbit orbit-two" />
        </div>

        <div
          className="login-card-wrap"
          onMouseMove={handleMove}
          onMouseLeave={() => setTilt({ x: 0, y: 0 })}
        >
          <div
            className="login-card"
            style={{ transform: `rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)` }}
          >
            <div className="card-top-line" />
            <div className="card-heading">
              <div className="card-icon"><LockKeyhole size={21} /></div>
              <div>
                <span className="card-eyebrow">WELCOME TO LEARNHUB</span>
                <h2>{mode === "login" ? "Welcome back." : "Create account."}</h2>
                <p>{mode === "login" ? "Sign in to continue your learning journey." : "Join us and start learning something new."}</p>
              </div>
            </div>

            <form onSubmit={handleSubmit}>
              {mode === "signup" && (
                <label className="login-field">
                  <span>FULL NAME</span>
                  <div className="field-control">
                    <User size={17} />
                    <input name="name" placeholder="Your full name" value={form.name} onChange={update} />
                  </div>
                </label>
              )}

              <label className="login-field">
                <span>EMAIL ADDRESS</span>
                <div className="field-control">
                  <Mail size={17} />
                  <input name="email" type="email" placeholder="you@example.com" value={form.email} onChange={update} />
                </div>
              </label>

              <label className="login-field">
                <span>PASSWORD</span>
                <div className="field-control">
                  <LockKeyhole size={17} />
                  <input name="password" type={showPassword ? "text" : "password"} placeholder="Enter your password" value={form.password} onChange={update} />
                  <button type="button" className="password-toggle" onClick={() => setShowPassword(!showPassword)} aria-label="Toggle password visibility">
                    {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                  </button>
                </div>
              </label>

              {mode === "signup" && (
                <label className="login-field">
                  <span>CONFIRM PASSWORD</span>
                  <div className="field-control">
                    <LockKeyhole size={17} />
                    <input name="confirm" type={showPassword ? "text" : "password"} placeholder="Repeat your password" value={form.confirm} onChange={update} />
                  </div>
                </label>
              )}

              {error && <div className="login-error">{error}</div>}

              <button className="login-submit" type="submit">
                {mode === "login" ? "Sign in to LearnHub" : "Create my account"}
                <ArrowRight size={18} />
              </button>
            </form>

            <div className="login-switch">
              {mode === "login" ? "New to LearnHub?" : "Already have an account?"}
              <button type="button" onClick={() => { setMode(mode === "login" ? "signup" : "login"); setError(""); }}>
                {mode === "login" ? "Create account" : "Sign in"}
              </button>
            </div>
            <div className="login-secure"><LockKeyhole size={12} /> YOUR LEARNING SPACE STARTS HERE</div>
          </div>
          <div className="card-shadow" />
        </div>
      </section>

      <footer className="login-footer">© 2026 LearnHub <span>·</span> Learn something extraordinary.</footer>
    </main>
  );
}
