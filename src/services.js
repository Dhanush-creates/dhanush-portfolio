const env = import.meta.env;
export const configured = !!(
  env.VITE_SUPABASE_URL && env.VITE_SUPABASE_ANON_KEY
);
let cached;
export const client = () =>
  (cached ??= import("@supabase/supabase-js").then(({ createClient }) =>
    createClient(env.VITE_SUPABASE_URL, env.VITE_SUPABASE_ANON_KEY, {
      auth: { flowType: "pkce", detectSessionInUrl: false },
    }),
  ));
export const emailReady = !!(
  env.VITE_EMAILJS_PUBLIC_KEY &&
  env.VITE_EMAILJS_TEMPLATE_ID &&
  env.VITE_EMAILJS_SERVICE_ID
);
export async function deliver(payload) {
  const { default: email } = await import("@emailjs/browser");
  return email.send(
    env.VITE_EMAILJS_SERVICE_ID,
    env.VITE_EMAILJS_TEMPLATE_ID,
    payload,
    { publicKey: env.VITE_EMAILJS_PUBLIC_KEY, limitRate: { throttle: 30000 } },
  );
}
export function safe(url) {
  if (!url) return;
  if (/^\.\/[\w.-]+$/.test(url)) return url;
  try {
    const u = new URL(url);
    if (
      u.protocol === "https:" ||
      (u.hostname === "www.skillrack.com" && u.protocol === "http:")
    )
      return u.href;
  } catch {}
}
export async function track(kind, label = "") {
  if (
    !configured ||
    localStorage.metrics !== "yes" ||
    navigator.globalPrivacyControl ||
    navigator.doNotTrack === "1"
  )
    return;
  try {
    const db = await client();
    await db.rpc("count_event", { kind, label: String(label).slice(0, 100) });
  } catch {}
}
export async function visits() {
  if (!configured || localStorage.metrics !== "yes") return;
  track("visit");
  track(
    "device",
    matchMedia("(max-width: 760px)").matches ? "Mobile" : "Desktop",
  );
  const day = new Date().toISOString().slice(0, 10);
  if (localStorage.visitDay !== day) {
    localStorage.visitDay = day;
    track("daily visitor");
  }
  try {
    if (location.hostname.endsWith('.github.io')) return;
    let r = await fetch('./api/country');
    if (r.ok) {
      let v = await r.json();
      if (v.country) track("country", v.country);
    }
  } catch {}
}
export async function github() {
  const fetchData = async (path) => {
    const r = await fetch(
      "https://api.github.com/users/Dhanush-creates" + path,
    );
    if (!r.ok) throw Error("GitHub temporarily unavailable");
    return r.json();
  };
  let repos = [],
    p = 1;
  do {
    const batch = await fetchData(
      "/repos?per_page=100&sort=updated&page=" + p++,
    );
    repos.push(...batch);
    if (batch.length < 100) break;
  } while (p < 11);
  return repos;
}
