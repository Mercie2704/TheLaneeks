/* =========================================================
   Site settings — edit these values, no coding needed.
   ========================================================= */
window.LANEEKS_CONFIG = {
  // WhatsApp number in international format, digits only (no +, spaces or leading 0)
  whatsapp: "2348167565806",

  // Where email enquiries go
  email: "thelaneeks@gmail.com",

  // ---------------------------------------------------------
  // ENQUIRY DATABASE (Supabase — free)
  // Collects every enquiry in one place so you can see them all on the
  // admin dashboard (admin.html). Setup steps: see SETUP-ADMIN.md
  //
  // url:     Supabase → Project Settings → Data API → Project URL
  // anonKey: Supabase → Project Settings → API Keys → the "anon public" key
  //          (or the "publishable" key, starting sb_publishable_)
  // Both are safe to publish: access is protected by supabase/setup.sql.
  // NEVER paste the "service_role" or "secret" key here.
  // ---------------------------------------------------------
  supabase: {
    url: "https://fizxifyfplmbkrxvqxje.supabase.co",
    anonKey: "sb_publishable_doPuO9RD5Aj_zc_pDePuzg_q5Fpm5Jx"
  },

  // Email address(es) allowed to use the admin dashboard.
  // Must match the list in supabase/setup.sql.
  adminEmails: ["thelaneeks@gmail.com"],

  // OPTIONAL — also get each enquiry emailed to you via https://formspree.io
  // Paste the form URL, e.g. "https://formspree.io/f/abcdwxyz", or leave "".
  formEndpoint: ""
};
