/* =========================================================
   Saves website enquiries to the Supabase database.
   Does nothing until Supabase is set up in config.js.
   ========================================================= */
const SB = "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.min.js";
const cfg = (window.LANEEKS_CONFIG || {}).supabase || {};

const loadSupabase = () => window.supabase ? Promise.resolve(window.supabase) : new Promise((ok, fail) => {
  const s = Object.assign(document.createElement("script"), { src: SB, onload: () => ok(window.supabase), onerror: fail });
  document.head.appendChild(s);
});

if (cfg.url && cfg.anonKey) {
  let client = null;
  const getClient = async () => {
    if (!client) {
      const { createClient } = await loadSupabase();
      // visitors never sign in, so no session storage or cross-tab locking is needed
      client = createClient(cfg.url, cfg.anonKey, {
        auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false, lock: async (_n, _t, fn) => await fn() },
      });
    }
    return client;
  };
  const clip = (s, n) => String(s || "").slice(0, n);

  window.LaneeksDB = {
    async save(d) {
      const sb = await getClient();
      const { error } = await sb.from("enquiries").insert({
        ref: clip(d.ref, 20),
        services: d.services.slice(0, 20).map((s) => clip(s, 80)),
        service_ids: d.serviceIds.slice(0, 20).map((s) => clip(s, 30)),
        biz_name: clip(d.bizName, 150),
        stage: clip(d.stage, 60),
        industry: clip(d.industry, 60),
        state: clip(d.state, 40),
        message: clip(d.message, 2900),
        full_name: clip(d.fullName, 110),
        phone: clip(d.phone, 25),
        email: clip(d.email, 150),
        channel: clip(d.channel, 20),
      });
      if (error) throw error;
    },
  };
  // warm up the library in the background so sending is instant
  setTimeout(() => getClient().catch(() => {}), 1500);
}
