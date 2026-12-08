# Set up your Enquiries Dashboard (about 10 minutes)

Your dashboard lives at **https://mercie2704.github.io/TheLaneeks/admin.html**.
There's also a small **Staff login** link at the bottom of the website.

Until you finish these steps, the dashboard shows the setup screen. To preview what it
looks like, click **Preview with sample data**, or open
`https://mercie2704.github.io/TheLaneeks/admin.html?demo`.

Everything below is free on Firebase's **Spark** plan, and you don't need a card.

---

## 1. Create a Firebase project
1. Go to **https://console.firebase.google.com** and sign in with **thelaneeks@gmail.com**.
2. Click **Create a project**, name it `laneeks`, and click through. You can turn Google Analytics off.

## 2. Turn on the database
1. In the left menu: **Build → Firestore Database → Create database**.
2. Location: choose **europe-west** (closest to Nigeria). Start in **production mode**.

## 3. Add the security rules
1. In Firestore, open the **Rules** tab.
2. Delete everything there and paste in the whole contents of the `firestore.rules` file from this project.
3. Click **Publish**.

## 4. Turn on sign-in, and create your admin account
1. Left menu: **Build → Authentication → Get started**.
2. Under **Sign-in method**, choose **Email/Password**, switch it **on**, and save.
3. Open the **Users** tab and click **Add user**.
   - Email: `thelaneeks@gmail.com`
   - Password: choose a strong one.

   Do this straight away: the first account created with that email is the admin account.

## 5. Connect the website
1. Click the ⚙️ gear icon next to **Project Overview**, open **Project settings**, then **General**.
2. Under **Your apps**, click the **`</>`** (Web) icon. Name it `website` and click **Register app**.
   You don't need Firebase Hosting.
3. Firebase shows a `firebaseConfig` block. Copy these four values into `assets/js/config.js`:

```js
firebase: {
  apiKey: "AIza....",
  authDomain: "laneeks-xxxx.firebaseapp.com",
  projectId: "laneeks-xxxx",
  appId: "1:1234567890:web:abcdef"
},
```

4. Save the file, then commit and push it to GitHub. GitHub Pages updates in a minute or two.

> These values are safe to make public. Your data is protected by the rules from step 3:
> visitors can only *send* enquiries, and only the admin email can *read* them.

## 6. Sign in
Open `admin.html` and sign in with the email and password from step 4. Every enquiry
sent from the website now appears here, live, from any device.

---

### Adding another staff member
1. Add their email to `adminEmails` in `assets/js/config.js`.
2. Add the same email to the list in `firestore.rules`, then publish the rules again in Firebase.
3. Create their user under **Authentication → Users**.

### Forgot your password?
Type your email on the sign-in screen and tap **Forgot password?**.
