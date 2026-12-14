import React, { useState, useEffect } from "react";
import { client, configured, github, safe } from "./services";
import { initial } from "./content";
const templates = {
  resumes: { title: "Software Engineering", url: "" },
  certificates: { title: "", issuer: "", url: "" },
  honors: { title: "", summary: "", status: "", body: "", url: "" },
};
const out = ({ data, error }) => {
  if (error) throw error;
  return data;
};
let authInit;
async function authenticate() {
  const db = await client();
  const code = new URLSearchParams(location.search).get("code");
  if (code) {
    history.replaceState(null, "", location.pathname + "#/admin");
    out(await db.auth.exchangeCodeForSession(code));
  }
  const { session } = out(await db.auth.getSession());
  if (!session) return { stage: "login" };
  if (!out(await db.rpc("is_owner"))) {
    await db.auth.signOut();
    throw Error("This account is not the configured portfolio owner.");
  }
  const factors = out(await db.auth.mfa.listFactors());
  if (factors.totp.length) return { stage: "verify", id: factors.totp[0].id };
  for (const x of factors.all.filter(
    (x) => x.status === "unverified" && x.factor_type === "totp",
  ))
    out(await db.auth.mfa.unenroll({ factorId: x.id }));
  const setup = out(
    await db.auth.mfa.enroll({
      factorType: "totp",
      friendlyName: "Portfolio " + Date.now(),
    }),
  );
  return { stage: "verify", id: setup.id, qr: setup.totp.qr_code };
}
export default function Admin() {
  const [state, S] = useState({ stage: "loading" }),
    [error, E] = useState(""),
    [busy, B] = useState(false);
  useEffect(() => {
    if (configured)
      (authInit ??= authenticate()).then(S).catch((e) => E(e.message));
  }, []);
  async function run(fn) {
    B(true);
    E("");
    try {
      await fn(await client());
    } catch (e) {
      E(e.message);
    } finally {
      B(false);
    }
  }
  return (
    <main className="admin wrap">
      <div className="row">
        <a href="./">← Portfolio</a>
        {configured && state.stage !== "login" && (
          <button
            onClick={() =>
              run(async (db) => {
                out(await db.auth.signOut({ scope: "local" }));
                location.replace("./");
              })
            }
          >
            Sign out
          </button>
        )}
      </div>
      <h1>Portfolio studio</h1>
      {!configured ? (
        <p>
          Publishing is offline. Connect the owner’s Supabase project using the
          setup guide to enable Google sign-in and two-step verification.
        </p>
      ) : state.stage === "login" ? (
        <button
          className="btn"
          disabled={busy}
          onClick={() =>
            run(async (db) =>
              out(
                await db.auth.signInWithOAuth({
                  provider: "google",
                  options: { redirectTo: location.origin + location.pathname },
                }),
              ),
            )
          }
        >
          Sign in with Google
        </button>
      ) : state.stage === "verify" ? (
        <form
          className="card pad"
          onSubmit={(e) => {
            e.preventDefault();
            let code = e.target.code.value;
            run(async (db) => {
              out(
                await db.auth.mfa.challengeAndVerify({
                  factorId: state.id,
                  code,
                }),
              );
              if (!out(await db.rpc("can_publish")))
                throw Error("Access denied");
              const row = out(
                await db.from("site").select("*").eq("id", 1).single(),
              );
              S({ stage: "edit", row, db });
            });
          }}
        >
          {state.qr && (
            <>
              <p>
                Scan once with your authenticator app. Keep this QR code
                private.
              </p>
              <img src={state.qr} alt="Authenticator setup" />
            </>
          )}
          <label>
            Authenticator code
            <input
              name="code"
              inputMode="numeric"
              autoComplete="one-time-code"
              pattern="[0-9]{6}"
              required
            />
          </label>
          <button disabled={busy} className="btn">
            Verify
          </button>
        </form>
      ) : state.stage === "edit" ? (
        <Editor db={state.db} row={state.row} />
      ) : (
        !error && <p>Checking your session…</p>
      )}
      <p role="alert">{error}</p>
    </main>
  );
}
function Editor({ db, row }) {
  const [d, D] = useState(row.content ?? initial),
    [v, V] = useState(row.version),
    [key, K] = useState("profile"),
    [status, S] = useState(""),
    [busy, B] = useState(false),
    [repos, R] = useState([]),
    [stats, T] = useState([]),
    [notice, N] = useState("");
  useEffect(() => {
    github()
      .then(R)
      .catch((e) => N(e.message));
    db.from("metrics")
      .select("*")
      .order("day", { ascending: false })
      .limit(1000)
      .then(({ data, error }) => (error ? N(error.message) : T(data)));
  }, []);
  function change(fn) {
    D((old) => {
      let copy = structuredClone(old);
      fn(copy);
      return copy;
    });
    S("Unpublished changes");
  }
  function field(k, obj, index) {
    const value = obj[k] ?? "";
    const set = (x) =>
      change((c) => {
        if (index === -1) c[key] = x;
        else if (index === undefined) c[key][k] = x;
        else c[key][index][k] = x;
      });
    const upload = async (file) => {
      if (!file) return;
      if (
        !["image/jpeg", "image/png", "image/webp", "application/pdf"].includes(
          file.type,
        ) ||
        file.size > 6 * 1024 * 1024
      ) {
        S("Choose a PDF, JPG, PNG or WebP under 6 MB.");
        return;
      }
      B(true);
      try {
        const bucket = db.storage.from("portfolio");
        const path = crypto.randomUUID() + "." + file.type.split("/")[1];
        out(await bucket.upload(path, file));
        set(bucket.getPublicUrl(path).data.publicUrl);
      } catch (e) {
        S(e.message);
      } finally {
        B(false);
      }
    };
    return (
      <label key={k}>
        {k}
        {k === "repo" ? (
          <select value={value} onChange={(e) => set(e.target.value)}>
            <option value="">No repository</option>
            {[...new Set([value, ...repos.map((r) => r.name)])]
              .filter(Boolean)
              .map((n) => (
                <option key={n}>{n}</option>
              ))}
          </select>
        ) : [
            "body",
            "intro",
            "summary",
            "about",
            "memberships",
            "list",
          ].includes(k) ? (
          <textarea
            value={value}
            rows={k === "body" ? 7 : 3}
            onChange={(e) => set(e.target.value)}
          />
        ) : (
          <input value={value} onChange={(e) => set(e.target.value)} />
        )}
        {["url", "image", "photo", "illustration"].includes(k) &&
          key !== "links" && (
            <>
              <input
                type="file"
                disabled={busy}
                accept={
                  key === "resumes"
                    ? "application/pdf"
                    : "image/png,image/jpeg,image/webp,application/pdf"
                }
                onChange={(e) => upload(e.target.files[0])}
              />
              <small>
                Uploads are public immediately. Only upload files cleared for
                publication.
              </small>
            </>
          )}
      </label>
    );
  }
  const entry = d[key];
  async function save() {
    B(true);
    try {
      for (const [group, items] of Object.entries(d)) {
        for (const obj of Array.isArray(items) ? items : [items]) {
          if (typeof obj !== "object") continue;
          if (
            ("title" in obj && !obj.title.trim()) ||
            ("name" in obj && !obj.name.trim())
          )
            throw Error("Missing name or title in " + group);
          for (const k of ["url", "demo", "image", "photo", "illustration"])
            if (obj[k] && !safe(obj[k]))
              throw Error("Check " + group + " " + k + " URL");
          if (["links", "certificates", "resumes"].includes(group) && !obj.url)
            throw Error("Add a URL in " + group);
        }
      }
      const result = out(
        await db
          .from("site")
          .update({ content: d, version: v + 1 })
          .eq("id", 1)
          .eq("version", v)
          .select("version")
          .maybeSingle(),
      );
      if (!result)
        throw Error(
          "The portfolio changed in another tab. Reload before editing.",
        );
      V(result.version);
      S("Published. Open the portfolio to see your changes.");
    } catch (e) {
      S(e.message);
    } finally {
      B(false);
    }
  }
  return (
    <>
      <p>Only publish information you want visible to everyone.</p>
      <label>
        Section
        <select value={key} onChange={(e) => K(e.target.value)}>
          {Object.keys(d)
            .concat("analytics")
            .map((k) => (
              <option key={k}>{k}</option>
            ))}
        </select>
      </label>
      {notice && <p>{notice}</p>}
      {key === "analytics" ? (
        <div className="card pad">
          <h3>Daily activity</h3>
          <p>
            Opt-in data only. Daily visitors count browsers once each UTC day.
            Up to 1,000 recent totals.
          </p>
          {!stats.length && <p>No data yet.</p>}
          {stats.map((r) => (
            <div key={r.day + r.kind + r.label}>
              {r.day} · {r.kind} · {r.label} <b>{r.total}</b>
            </div>
          ))}
        </div>
      ) : Array.isArray(entry) ? (
        <>
          {entry.map((o, i) => (
            <details className="card pad" key={key + i}>
              <summary>{o.title || o.name || "New item"}</summary>
              {Object.keys({ ...templates[key], ...o }).map((k) =>
                field(k, o, i),
              )}
              <div className="row">
                {i > 0 && (
                  <button
                    onClick={() =>
                      change((c) => {
                        c[key].splice(i - 1, 0, c[key].splice(i, 1)[0]);
                      })
                    }
                  >
                    Move up
                  </button>
                )}
                <button onClick={() => change((c) => c[key].splice(i, 1))}>
                  Remove from draft
                </button>
              </div>
            </details>
          ))}
          <button
            className="btn outline"
            onClick={() =>
              change((c) =>
                c[key].push(
                  templates[key]
                    ? { ...templates[key] }
                    : Object.fromEntries(
                        Object.keys(initial[key][0]).map((k) => [k, ""]),
                      ),
                ),
              )
            }
          >
            Add item
          </button>
          {key === "projects" && (
            <label>
              Import a GitHub repository
              <select
                value=""
                onChange={(e) => {
                  const repo = repos.find((r) => r.name === e.target.value);
                  if (repo)
                    change((c) =>
                      c.projects.push({
                        title: repo.name,
                        summary: repo.description || "",
                        tags: repo.language || "",
                        status: "Personal project",
                        role: "",
                        body: "",
                        repo: repo.name,
                        demo: repo.homepage || "",
                        image: "",
                        art: "aura",
                      }),
                    );
                }}
              >
                <option value="">Select a public repository</option>
                {repos.map((r) => (
                  <option key={r.id}>{r.name}</option>
                ))}
              </select>
            </label>
          )}
        </>
      ) : (
        <div className="card pad">
          {typeof entry === "string"
            ? field(key, d, -1)
            : Object.keys(entry).map((k) => field(k, entry))}
        </div>
      )}
      <div className="row save">
        <button className="btn" disabled={busy} onClick={save}>
          Publish changes
        </button>
        <span role="status">{status}</span>
      </div>
    </>
  );
}
