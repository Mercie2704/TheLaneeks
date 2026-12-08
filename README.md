# The Laneeks Brand — Website & Enquiry App

Business registration, compliance & growth — handled for you.

A static website for The Laneeks Brand with a built-in multi-step enquiry app
and a private admin dashboard showing every enquiry across all services.

- Website: https://mercie2704.github.io/TheLaneeks/
- Admin dashboard: https://mercie2704.github.io/TheLaneeks/admin.html

## Run it
Open `index.html` in any browser. No build step needed.

## Settings
Edit `assets/js/config.js` to change the WhatsApp number or email, and to connect
the Supabase enquiry database. See **SETUP-ADMIN.md** for the database setup.

## Structure
- `index.html`: the website
- `admin.html`: the enquiries dashboard (sign-in required)
- `assets/css/`: styles (brand colours at the top of `styles.css`)
- `assets/js/app.js`: services, enquiry form, learn carousel, FAQ
- `assets/js/db.js`: saves enquiries to Supabase
- `assets/js/admin.js`: the dashboard
- `supabase/setup.sql`: database table and security rules
- `assets/img/`: logo and fliers
