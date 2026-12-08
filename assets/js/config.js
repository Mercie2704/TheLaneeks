/* =========================================================
   Site settings — edit these values, no coding needed.
   ========================================================= */
window.LANEEKS_CONFIG = {
  // WhatsApp number in international format, digits only (no +, spaces or leading 0)
  whatsapp: "2348167565806",

  // Where email enquiries go
  email: "thelaneeks@gmail.com",

  // ---------------------------------------------------------
  // ENQUIRY DATABASE (Google Firebase — free)
  // Fill this in to collect every enquiry in one place and view them all
  // on your admin dashboard (admin.html). Setup steps: see SETUP-ADMIN.md
  // These values are safe to publish — access is protected by firestore.rules.
  // ---------------------------------------------------------
  firebase: {
    apiKey: "",
    authDomain: "",
    projectId: "",
    appId: ""
  },

  // Email address(es) allowed to sign in to the admin dashboard.
  // Must match the list in firestore.rules.
  adminEmails: ["thelaneeks@gmail.com"],

  // OPTIONAL — also get each enquiry emailed to you via https://formspree.io
  // Paste the form URL, e.g. "https://formspree.io/f/abcdwxyz", or leave "".
  formEndpoint: ""
};
