import React, { useEffect, useState, useRef, lazy, Suspense } from "react";
import { createRoot } from "react-dom/client";
import {
  motion,
  MotionConfig,
  AnimatePresence,
  useReducedMotion,
} from "motion/react";
import {
  Moon,
  Sun,
  Menu,
  X,
  ArrowUpRight,
  ArrowRight,
  ArrowDown,
  ArrowLeft,
  MapPin,
  CodeXml,
  BrainCircuit,
  Cpu,
  Mail,
  Copy,
  Download,
  ExternalLink,
  ChevronRight,
  GraduationCap,
  Medal,
  FileText,
  BriefcaseBusiness,
  FlaskConical,
  Layers,
  Check,
  Send,
  ArrowUp,
  RotateCw,
} from "lucide-react";
import "@fontsource-variable/manrope/index.css";
import "@fontsource-variable/space-grotesk/index.css";
import "./style.css";
import { initial } from "./content";
import {
  safe,
  client,
  configured,
  deliver,
  emailReady,
  track,
  visits,
  github,
} from "./services";
const Admin = lazy(() => import("./admin"));
const sections = ["Projects", "Experience", "Research", "Skills", "About"];
const names = {
  projects: "Projects",
  experience: "Experience",
  research: "Research",
  honors: "Achievements",
  resumes: "Résumés",
};
const urlFor = (type, i) => "#/" + type + "/" + i;
function Header({ profile }) {
  const [dark, D] = useState(document.documentElement.dataset.theme === "dark"),
    [open, O] = useState(false);
  useEffect(() => {
    if (!open) return;
    const close = (e) => {
      if (
        e.key === "Escape" ||
        (e.type === "pointerdown" && !e.target.closest("header"))
      )
        O(false);
    };
    document.addEventListener("keydown", close);
    document.addEventListener("pointerdown", close);
    return () => {
      document.removeEventListener("keydown", close);
      document.removeEventListener("pointerdown", close);
    };
  }, [open]);
  return (
    <header>
      <div className="wrap bar">
        <a
          href="#home"
          className="brand"
          aria-label={profile.name + " home"}
          onClick={() => O(false)}
        >
          <img width="51" height="42" src="./mark.svg" alt="" />
        </a>
        <nav id="site-menu" className={open ? "visible" : ""}>
          {sections.map((n) => (
            <a key={n} onClick={() => O(false)} href={"#" + n.toLowerCase()}>
              {n}
            </a>
          ))}
        </nav>
        <div className="row">
          <button
            className="round"
            aria-label={"Use " + (dark ? "light" : "dark") + " theme"}
            onClick={() => {
              document.documentElement.dataset.theme = localStorage.theme = dark
                ? "light"
                : "dark";
              D(!dark);
            }}
          >
            {dark ? <Sun /> : <Moon />}
          </button>
          <a className="btn small" href="#contact" onClick={() => O(false)}>
            Let’s talk <ArrowUpRight />
          </a>
          <button
            aria-controls="site-menu"
            aria-expanded={open}
            aria-label="Toggle menu"
            className="mobile round"
            onClick={() => O(!open)}
          >
            {open ? <X /> : <Menu />}
          </button>
        </div>
      </div>
    </header>
  );
}
function Portrait({ p }) {
  const [art, A] = useState(false),
    start = useRef(null),
    skip = useRef(false),
    reduced = useReducedMotion();
  return (
    <div className="portrait">
      <div className="dots" />
      <div className="orbit" />
      <i className="float f1">
        <CodeXml />
      </i>
      <i className="float f2">
        <BrainCircuit />
      </i>
      <i className="float f3">
        <Cpu />
      </i>
      <button
        className="deck"
        aria-label={art ? "Show original photo" : "Show illustrated portrait"}
        onPointerDown={(e) => {
          start.current = e.clientX;
          skip.current = false;
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerCancel={() => (start.current = null)}
        onPointerUp={(e) => {
          if (
            start.current !== null &&
            Math.abs(e.clientX - start.current) > 32
          ) {
            skip.current = true;
            A(!art);
          }
          start.current = null;
        }}
        onClick={(e) => {
          if (!skip.current || !e.detail) A(!art);
          skip.current = false;
        }}
        onKeyDown={(e) => {
          if (["ArrowLeft", "ArrowRight"].includes(e.key)) {
            e.preventDefault();
            A(!art);
          }
        }}
      >
        {[p.photo, p.illustration].map((src, i) => {
          const top = Number(art) === i;
          return (
            <motion.div
              key={i}
              initial={false}
              animate={{
                rotate: top ? -3 : 7,
                x: top ? 0 : "5%",
                y: top ? 0 : "2%",
                scale: top ? 1 : 0.96,
                zIndex: top ? 2 : 1,
              }}
              transition={{
                duration: reduced ? 0 : 0.48,
                ease: [0.2, 0.85, 0.3, 1],
              }}
              className="print"
            >
              <img
                draggable="false"
                fetchPriority={i ? "low" : "high"}
                aria-hidden={!top}
                alt={i ? "Illustration of Dhanush" : "Dhanush S"}
                src={safe(src)}
              />
            </motion.div>
          );
        })}
      </button>
      <button className="switch" onClick={() => A(!art)}>
        <span className={art ? "" : "on"} />
        <span className={art ? "on" : ""} />
        {art ? "View photo" : "View AI portrait"} <RotateCw size={14} />
      </button>
    </div>
  );
}
function Calendar() {
  const [cal, set] = useState(null);
  useEffect(() => {
    if (location.protocol !== "file:" && !location.hostname.endsWith(".github.io"))
      fetch("./api/contributions")
        .then((r) =>
          r.ok && r.headers.get("content-type")?.includes("application/json")
            ? r.json()
            : null,
        )
        .then(set)
        .catch(() => {});
  }, []);
  return cal?.weeks ? (
    <div className="card pad">
      <h3>{cal.totalContributions} GitHub contributions in the last year</h3>
      <div className="calendar">
        {cal.weeks.map((w, i) => (
          <div key={i}>
            {w.contributionDays.map((day) => (
              <i
                key={day.date}
                title={day.date + " · " + day.contributionCount}
                style={{
                  opacity: day.contributionCount
                    ? Math.min(0.3 + day.contributionCount / 10, 1)
                    : 0.09,
                }}
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  ) : null;
}
function Magnetic({ children, href }) {
  const reduce = useReducedMotion();
  return (
    <a
      className="btn"
      href={href}
      onPointerMove={(e) => {
        if (reduce || e.pointerType !== "mouse") return;
        const box = e.currentTarget.getBoundingClientRect();
        e.currentTarget.style.transform =
          "translate(" +
          (e.clientX - box.x - box.width / 2) * 0.07 +
          "px," +
          (e.clientY - box.y - box.height / 2) * 0.13 +
          "px)";
      }}
      onPointerLeave={(e) => (e.currentTarget.style.transform = "")}
    >
      {children}
    </a>
  );
}
function Hero({ d }) {
  const p = d.profile;
  return (
    <>
      <div className="hero wrap">
        <div>
          <div className="available">
            <i />
            {p.availability}
          </div>
          <h1>
            {p.name}
            <em>.</em>
          </h1>
          <h2>{p.title}</h2>
          <p>{p.intro}</p>
          <div className="row actions">
            <Magnetic href="#projects">
              Explore projects <ArrowDown />
            </Magnetic>
            <a
              className="btn outline"
              href={d.resumes.length ? "#/resumes" : "#contact"}
            >
              {d.resumes.length ? "View résumé" : "Get in touch"}{" "}
              {d.resumes.length ? <FileText /> : <ArrowUpRight />}
            </a>
          </div>
          <div className="meta">
            <MapPin size={16} />
            {p.location}
            <b />{" "}
            {d.links.slice(0, 2).map((l) => (
              <Outbound key={l.name} l={l} />
            ))}
          </div>
        </div>
        <Portrait p={p} />
      </div>
      <div className="stats wrap">
        {[
          [Layers, d.profile.hackathons, "Hackathons", "honors"],
          [
            BriefcaseBusiness,
            String(d.experience.length).padStart(2, "0"),
            "Internships",
            "experience",
          ],
          [
            FlaskConical,
            d.profile.publishedApplications,
            "Published patent application",
            "research",
          ],
          [GraduationCap, d.profile.cgpa, "CGPA / 10", "about"],
        ].map(([Icon, num, s, id]) => (
          <a href={"#" + id} key={s}>
            <Icon />
            <div>
              <strong>{num}</strong>
              <small>{s}</small>
            </div>
          </a>
        ))}
      </div>
    </>
  );
}
function Outbound({ l }) {
  return (
    <a
      href={safe(l.url)}
      target="_blank"
      rel="noreferrer"
      onClick={() => track("link", l.name)}
    >
      {l.name} <ArrowUpRight size={14} />
    </a>
  );
}
function Section({ id, label, title, children }) {
  return (
    <motion.section
      id={id}
      className="wrap block"
      initial={{ opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "120px" }}
      transition={{ duration: 0.42 }}
    >
      <div className="eyebrow">{label}</div>
      <h2>{title}</h2>
      {children}
    </motion.section>
  );
}
function Tags({ s }) {
  return (
    <div className="tags">
      {s?.split(",").map((t) => (
        <span key={t}>{t.trim()}</span>
      ))}
    </div>
  );
}
function Artwork({ p }) {
  if (safe(p.image)) return <img className="art" src={safe(p.image)} alt="" />;
  return (
    <div className={"art " + p.art}>
      <svg
        viewBox="0 0 360 206"
        fill="none"
        stroke="currentColor"
        aria-hidden="true"
      >
        {p.art === "queue" ? (
          <g transform="translate(180 95) rotate(-12)">
            {[-1, 0, 1].map((n, i) => (
              <g
                key={i}
                transform={"translate(" + n * 76 + " " + Math.abs(n) * 19 + ")"}
              >
                <rect
                  x="-35"
                  y="-48"
                  width="70"
                  height="96"
                  rx="9"
                  fill={n ? "#dcf9ef" : "#135440"}
                />
                <path
                  d="M-34 19H34"
                  strokeDasharray="3"
                  stroke={n ? "currentColor" : "white"}
                />
                <text
                  y="1"
                  textAnchor="middle"
                  fontSize="24"
                  fill={n ? "#135440" : "white"}
                  stroke="none"
                >
                  0{i + 1}
                </text>
                <path stroke={n ? "currentColor" : "white"} d="M-18 32H18" />
              </g>
            ))}
          </g>
        ) : p.art === "rain" ? (
          <g strokeWidth="2" strokeLinejoin="round">
            <path d="M83 104l70-57 121 36-70 58z" fill="#85c1fc" />
            <path d="M83 104v38l121 33v-34zm121 37v34l70-54V83z" fill="#fff" />
            <path
              d="M206 141l32-66 36 8M83 104l34-68 121 39M117 36l36 11M84 104l120 37"
              fill="#bbdcff"
            />
            {Array.from({ length: 10 }, (_, i) => (
              <path
                key={i}
                d={"M" + (90 + i * 20) + " " + ((i % 3) * 9 + 8) + "l-6 13"}
              />
            ))}
          </g>
        ) : (
          Array.from({ length: 34 }, (_, i) => (
            <ellipse
              key={i}
              cx="180"
              cy="103"
              rx="88"
              ry="43"
              transform={"rotate(" + i * 5.3 + " 180 103)"}
              opacity=".8"
            />
          ))
        )}
      </svg>
    </div>
  );
}
function Projects({ d, repos }) {
  const [filter, F] = useState("All");
  return (
    <Section id="projects" label="01 / Portfolio" title="Selected projects">
      <div className="filters">
        {["All", "AI & ML", "Web", "GitHub"]
          .filter((s) => s !== "GitHub" || d.projects.some((p) => p.repo))
          .map((s) => (
            <button key={s} aria-pressed={filter === s} onClick={() => F(s)}>
              {s}
            </button>
          ))}
      </div>
      <div className="grid">
        {d.projects.map((p, i) => {
          const repo = repos.find((x) => x.name === p.repo);
          if (
            (filter === "AI & ML" && !/Ollama|AI|ML/i.test(p.tags)) ||
            (filter === "Web" &&
              !/web|frontend/i.test(p.status + p.role + p.tags)) ||
            (filter === "GitHub" && !p.repo)
          )
            return null;
          return (
            <a key={i} href={urlFor("projects", i)} className="card project">
              <Artwork p={p} />
              <div className="pad">
                <small>{p.status}</small>
                <h3>
                  {p.title} <ArrowUpRight />
                </h3>
                <p>{p.summary}</p>
                <Tags s={p.tags} />
                {repo && (
                  <small>
                    {repo.language} · {repo.stargazers_count} stars
                  </small>
                )}
              </div>
            </a>
          );
        })}
      </div>
    </Section>
  );
}
function Experience({ d }) {
  return (
    <Section id="experience" label="02 / Experience" title="Internships">
      {d.experience.map((p, i) => (
        <a key={i} className="job" href={urlFor("experience", i)}>
          <small>{p.date}</small>
          <div>
            <h3>{p.title}</h3>
            <b>{p.role}</b>
            <p>{p.summary}</p>
          </div>
          <ChevronRight />
        </a>
      ))}
    </Section>
  );
}
function List({ d, type }) {
  return (
    <div className="grid">
      {d[type].map((p, i) => (
        <a className="pad card" key={i} href={urlFor(type, i)}>
          <small>{p.status}</small>
          <h3>
            {p.title} <ArrowUpRight />
          </h3>
          <p>{p.summary}</p>
          {p.date && <b>{p.date}</b>}
        </a>
      ))}
    </div>
  );
}
function Skills({ d, repos }) {
  return (
    <Section id="skills" label="04 / Skills" title="Tools & technologies">
      <p>
        Foundational knowledge and project experience, including AI-assisted
        development. I practice arrays, strings and loops in Python and Java.
      </p>
      <div className="grid">
        {d.skills.map((p) => (
          <div className="card pad" key={p.name}>
            <h3>{p.name}</h3>
            <Tags s={p.list} />
          </div>
        ))}
      </div>
      <div className="coding row">
        {d.links
          .filter((l) => ["GitHub", "SkillRack", "LeetCode"].includes(l.name))
          .map((l) => (
            <Outbound key={l.name} l={l} />
          ))}
        {repos.length > 0 && (
          <small>
            {repos.length} public repositories ·{" "}
            {repos.reduce((a, b) => a + b.stargazers_count, 0)} stars
          </small>
        )}
      </div>
      <Calendar />
      <Activity />
    </Section>
  );
}
function Activity() {
  const [a, set] = useState([]);
  useEffect(() => {
    fetch(
      "https://api.github.com/users/Dhanush-creates/events/public?per_page=100",
    )
      .then((r) => r.json())
      .then((x) => {
        if (Array.isArray(x))
          set(
            x
              .filter((v) =>
                [
                  "PushEvent",
                  "PullRequestEvent",
                  "IssuesEvent",
                  "CreateEvent",
                ].includes(v.type),
              )
              .slice(0, 4),
          );
      })
      .catch(() => {});
  }, []);
  return a.length ? (
    <details>
      <summary>Recent public GitHub activity</summary>
      {a.map((e) => (
        <p key={e.id}>
          {e.created_at.slice(0, 10)} · {e.type.replace("Event", "")} ·{" "}
          {e.repo.name}
        </p>
      ))}
    </details>
  ) : null;
}
function About({ d }) {
  return (
    <Section id="about" label="05 / About" title="Beyond the projects">
      <div className="split">
        <div>
          <p>{d.profile.about}</p>
          <h3>Communities</h3>
          <p>{d.memberships}</p>
          <p>
            Tamil (native) · English (reading and writing, developing spoken
            fluency)
          </p>
        </div>
        <div>
          {d.education.map((e) => (
            <div key={e.name} className="card pad">
              <GraduationCap />
              <small>{e.date}</small>
              <h3>{e.name}</h3>
              <p>{e.degree}</p>
              <b>{e.result}</b>
            </div>
          ))}
          {d.resumes.length > 0 && (
            <a className="btn" href="#/resumes">
              View résumés <FileText />
            </a>
          )}
        </div>
      </div>
    </Section>
  );
}
function Contact({ d }) {
  const [status, S] = useState(""),
    [copy, C] = useState(false),
    [busy, B] = useState(false),
    p = d.profile;
  async function send(e) {
    e.preventDefault();
    const form = e.currentTarget,
      v = Object.fromEntries(new FormData(form));
    if (busy || v.company_url) return;
    const draft =
      "mailto:" +
      p.email +
      "?subject=" +
      encodeURIComponent(v.subject) +
      "&body=" +
      encodeURIComponent(v.message + "\n\n" + v.from_name + " · " + v.reply_to);
    if (!emailReady) {
      location.href = draft;
      S(
        "Send the draft in your email app, or email me directly at " +
          p.email +
          ".",
      );
      return;
    }
    B(true);
    try {
      await deliver(v);
      track("contact", v.subject);
      S("Message sent. Thanks for reaching out!");
      form.reset();
    } catch {
      S("Could not send. Please email " + p.email + " directly.");
    } finally {
      B(false);
    }
  }
  return (
    <Section id="contact" label="07 / Contact" title="Let’s talk">
      <div className="split">
        <div>
          <p>
            Have an internship, placement opportunity or research idea in mind?
            I’d love to hear about it.
          </p>
          <div className="row email">
            <a href={"mailto:" + p.email}>{p.email}</a>
            <button
              aria-label="Copy email"
              className="round"
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(p.email);
                  C(true);
                  setTimeout(() => C(false), 2200);
                } catch {
                  S("Copy this address manually: " + p.email);
                }
              }}
            >
              {copy ? <Check /> : <Copy />}
            </button>
          </div>
          <div className="social">
            {d.links.map((l) => (
              <Outbound l={l} key={l.name} />
            ))}
          </div>
        </div>
        <form className="card pad" onSubmit={send}>
          <label>
            Name
            <input required name="from_name" maxLength={90} />
          </label>
          <label>
            Email
            <input required name="reply_to" type="email" maxLength={180} />
          </label>
          <label>
            Topic
            <select name="subject">
              {[
                "Internship",
                "Placement",
                "Research collaboration",
                "Other",
              ].map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
          </label>
          <input hidden tabIndex="-1" name="company_url" autoComplete="off" />
          <label>
            Message
            <textarea name="message" required rows="4" maxLength={1500} />
          </label>
          <button className="btn" disabled={busy}>
            {busy
              ? "Sending…"
              : emailReady
                ? "Send message"
                : "Open email draft"}{" "}
            <Send />
          </button>
          <p role="status">{status}</p>
        </form>
      </div>
    </Section>
  );
}
function Home({ d, repos }) {
  return (
    <>
      <Hero d={d} />
      <Projects d={d} repos={repos} />
      <Experience d={d} />
      <Section
        id="research"
        label="03 / Research"
        title="Research & innovation"
      >
        <List d={d} type="research" />
      </Section>
      <Skills d={d} repos={repos} />
      <About d={d} />
      <Section id="honors" label="06 / Recognition" title="Achievements">
        <List d={d} type="honors" />
        <a className="btn outline" href="#/gallery">
          {d.certificates.length
            ? "Achievements & certificates"
            : "Achievement gallery"}{" "}
          <ArrowRight />
        </a>
      </Section>
      <Contact d={d} />
    </>
  );
}
function Detail({ d, route, repos }) {
  const [, type, id] = route.split("/"),
    p = Object.hasOwn(names, type) ? d[type]?.[Number(id)] : null;
  useEffect(() => {
    if (p && type === "projects") track("project", p.title);
  }, [route, p?.title]);
  const repo = repos.find((x) => x.name === p?.repo);
  return (
    <div className="wrap detail">
      <a href={"#" + (type in names && type !== "resumes" ? type : "home")}>
        <ArrowLeft /> Back to portfolio
      </a>
      {type === "gallery" ? (
        <>
          <h1>Achievements</h1>
          <List d={d} type="honors" />
          {d.certificates.length > 0 && (
            <>
              <h2>Certificates</h2>
              {d.certificates.map((c) => (
                <a
                  key={c.title}
                  className="job"
                  href={safe(c.url)}
                  target="_blank"
                  rel="noreferrer"
                >
                  {c.title} · {c.issuer} <ExternalLink />
                </a>
              ))}
            </>
          )}
        </>
      ) : type === "resumes" && !id ? (
        <>
          <h1>Résumés</h1>
          {d.resumes.map((r, i) => (
            <a key={i} className="job" href={urlFor(type, i)}>
              {r.title}
              <ChevronRight />
            </a>
          ))}
        </>
      ) : p ? (
        <>
          <small>{p.status || p.date || names[type]}</small>
          <h1>{p.title}</h1>
          <h3>{p.role || p.date}</h3>
          <p>{p.summary}</p>
          {type === "projects" && <Artwork p={p} />}
          <p className="body">{p.body}</p>
          <Tags s={p.tags} />
          {type === "resumes" && safe(p.url) && (
            <iframe title={p.title} src={safe(p.url)}></iframe>
          )}
          <div className="row">
            {safe(p.url) && (
              <a
                className="btn"
                href={safe(p.url)}
                target="_blank"
                rel="noreferrer"
                onClick={() => track("link", p.title)}
              >
                {type === "resumes"
                  ? "Open PDF"
                  : type === "research"
                    ? "View publication"
                    : "View record"}{" "}
                <ExternalLink />
              </a>
            )}
            {type === "resumes" && (
              <a
                className="btn outline"
                href={safe(p.url)}
                download
                onClick={async (e) => {
                  e.preventDefault();
                  try {
                    let r = await fetch(safe(p.url));
                    if (!r.ok) throw Error();
                    const a = document.createElement("a");
                    a.href = URL.createObjectURL(await r.blob());
                    a.download = p.title + ".pdf";
                    a.click();
                    setTimeout(() => URL.revokeObjectURL(a.href), 30000);
                    track("download", p.title);
                  } catch {
                    location.href = safe(p.url);
                  }
                }}
              >
                Download <Download />
              </a>
            )}
            {p.repo && (
              <Outbound
                l={{
                  name: "GitHub",
                  url:
                    "https://github.com/Dhanush-creates/" +
                    encodeURIComponent(p.repo),
                }}
              />
            )}
            {safe(p.demo) && (
              <Outbound l={{ name: "Live demo", url: p.demo }} />
            )}
          </div>
          {repo && (
            <p>
              {repo.language} · {repo.stargazers_count} stars · Updated{" "}
              {repo.pushed_at?.slice(0, 10)}
            </p>
          )}
          <a className="btn outline" href="#contact">
            Contact me <Mail />
          </a>
        </>
      ) : (
        <h2>Page unavailable</h2>
      )}
    </div>
  );
}
function Metrics() {
  const [yes, Y] = useState(localStorage.metrics === "yes");
  if (
    !configured ||
    navigator.globalPrivacyControl ||
    navigator.doNotTrack === "1"
  )
    return null;
  return (
    <details>
      <summary>Analytics preferences</summary>
      <p>
        Optional daily counts of visits, device class, approximate country,
        projects and actions. No names or message content are sent to analytics.
      </p>
      <button
        className="btn outline"
        onClick={() => {
          localStorage.metrics = yes ? "no" : "yes";
          Y(!yes);
          if (!yes) visits();
        }}
      >
        {yes ? "Turn analytics off" : "Allow analytics"}
      </button>
    </details>
  );
}
function App() {
  const [d, D] = useState(initial),
    [hash, H] = useState(location.hash.slice(1)),
    [repos, R] = useState([]);
  const admin =
      hash === "/admin" || new URLSearchParams(location.search).has("code"),
    route = hash.startsWith("/") ? hash : "";
  useEffect(() => {
    const update = () => H(location.hash.slice(1));
    addEventListener("hashchange", update);
    if (!admin) {
      visits();
      github()
        .then(R)
        .catch(() => {});
      if (configured)
        client()
          .then((db) =>
            db.from("site").select("content").eq("id", 1).maybeSingle(),
          )
          .then(({ data }) => {
            if (data?.content) D(data.content);
          })
          .catch(() => {});
    }
    return () => removeEventListener("hashchange", update);
  }, [admin]);
  useEffect(() => {
    if (admin) return;
    document.title =
      (route ? names[route.split("/")[1]] || "Gallery" : d.profile.title) +
      " · " +
      d.profile.name;
    if (route || !hash || hash === "home")
      scrollTo({ top: 0, behavior: "instant" });
    else
      requestAnimationFrame(() =>
        document.getElementById(hash)?.scrollIntoView(),
      );
  }, [hash, admin]);
  return (
    <MotionConfig reducedMotion="user">
      {admin ? (
        <Suspense fallback={<p>Loading studio…</p>}>
          <Admin />
        </Suspense>
      ) : (
        <>
          <Header profile={d.profile} />
          <AnimatePresence initial={false}>
            <motion.main
              key={route}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25 }}
            >
              {route ? (
                <Detail route={route} d={d} repos={repos} />
              ) : (
                <Home d={d} repos={repos} />
              )}
            </motion.main>
          </AnimatePresence>
          <footer className="wrap">
            <span>
              © {new Date().getFullYear()} {d.profile.name}
            </span>
            <Metrics />
            <a href="#home">
              Back to top <ArrowUp />
            </a>
          </footer>
        </>
      )}
    </MotionConfig>
  );
}
createRoot(document.getElementById("root")).render(<App />);
