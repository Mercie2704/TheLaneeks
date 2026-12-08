# Set up your Enquiries Dashboard with Supabase (about 10 minutes)

Your dashboard lives at **https://mercie2704.github.io/TheLaneeks/admin.html**.
There's also a small **Staff login** link at the bottom of the website.

Your Supabase project is already linked by its address:
`https://fizxifyfplmbkrxvqxje.supabase.co`

To preview the dashboard before setup, open
`https://mercie2704.github.io/TheLaneeks/admin.html?demo`.

---

## 1. Create the enquiries table and its security rules
1. Open your project at **https://supabase.com/dashboard**.
2. In the left menu, open **SQL Editor** and click **New query**.
3. Paste in the whole contents of `supabase/setup.sql` from this project, then click **Run**.
   You should see "Success. No rows returned".

## 2. Create your admin login
1. Left menu: **Authentication → Users → Add user → Create new user**.
   - Email: `thelaneeks@gmail.com`
   - Password: choose a strong one.
   - Tick **Auto Confirm User**.
2. **Turn off public sign-ups** so nobody else can create an account:
   **Authentication → Sign In / Providers**, switch off **Allow new users to sign up**, then **Save**.

## 3. Allow password-reset emails to come back to your dashboard
**Authentication → URL Configuration**:
- **Site URL:** `https://mercie2704.github.io/TheLaneeks/`
- **Redirect URLs:** add `https://mercie2704.github.io/TheLaneeks/admin.html`

## 4. Connect the website
1. Go to **Project Settings → API Keys**.
2. Copy the **anon public** key (it starts with `eyJ`), or the **publishable** key (it starts with `sb_publishable_`).
3. Paste it into `assets/js/config.js` as `anonKey: "..."`, then commit and push to GitHub.

> The anon / publishable key is designed to be public. Your data is protected by the
> rules from step 1: visitors can only *send* enquiries, and only the admin email can *read* them.
>
> ⚠️ **Never** use the `service_role` or `secret` key on the website. That key bypasses all security.

## 5. Sign in
Open `admin.html` and sign in with the email and password from step 2. Every enquiry
from the website now appears here, live, from any device.

---

### Adding another staff member
1. Add their email to `adminEmails` in `assets/js/config.js`.
2. Add it to the list inside `is_laneeks_admin()` in `supabase/setup.sql`, then run the file again in the SQL Editor.
3. Create their user under **Authentication → Users** (tick **Auto Confirm User**).

### Forgot your password?
Type your email on the sign-in screen and tap **Forgot password?**. The email link brings
you back to the dashboard, where you can choose a new password.

### Free plan note
Supabase pauses free projects after about a week with no activity. If the dashboard stops
loading, open your Supabase dashboard and click **Restore project**. Regular enquiries
and dashboard visits keep it active.
