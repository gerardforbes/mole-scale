# Setting up Mole Scale

This is the **one-time** setup. Steps 1–3 have already been done for the live app at https://gerardforbes.github.io/mole-scale/. They are written down here as a record, and in case the app ever needs to be set up again under a different GitHub account. Steps 4–6 are for each teacher and each school.

A few words used below:

- **GitHub:** the website that stores the app's files and publishes the app for free.
- **Repository:** the folder on GitHub that holds all of the app's files.
- **GitHub Pages:** GitHub's free web hosting. It turns the repository into the app's web address.
- **GitHub Actions:** GitHub's automatic checker. It tests and publishes the app every time a change is saved.

---

## 1. Create the GitHub repository and put the code in it

*Already done: the repository is https://github.com/gerardforbes/mole-scale.*

You need a free GitHub account (https://github.com/signup) and Claude Code open in the project folder on a computer.

1. In Claude Code, type `! gh auth login` and press Enter. Choose **GitHub.com**, then **HTTPS**, then **Login with a web browser**.
2. Copy the one-time code it shows, open https://github.com/login/device, paste the code, and click **Authorize**.
   *What you should see:* `✓ Logged in as <your username>`.
3. Type `! gh auth refresh -h github.com -s workflow` and authorize again the same way. This gives permission to set up automatic publishing.
4. Ask Claude Code: *"Create a public GitHub repository called mole-scale from this folder and push the code."*
   *What you should see:* a link like `https://github.com/<your username>/mole-scale`. Opening it shows the project's files.

The repository must be **public**, because GitHub Pages is free only for public repositories. That's fine: the app contains no passwords and collects no student data.

If the repository has a different name or owner, the app's address changes too. In that case, ask Claude Code to update the address in `vite.config.ts` and in these documents.

---

## 2. Turn on GitHub Pages and find the app's link

*Already done.*

1. Open the repository's settings for Pages: https://github.com/gerardforbes/mole-scale/settings/pages.
2. Under **Build and deployment → Source**, choose **GitHub Actions**.
   *What you should see:* "GitHub Pages source saved." There is no Save button to press.
3. The app's link is `https://<username>.github.io/mole-scale/`. For this app it is **https://gerardforbes.github.io/mole-scale/**. It appears at the top of the same settings page once the first publish has finished.

---

## 3. Confirm the first publish worked

*Already done.*

1. Open https://github.com/gerardforbes/mole-scale/actions.
2. Wait for the top row, **Test and publish**, to finish. It takes about 2 minutes.

| You see | It means |
| --- | --- |
| A **green check ✓** | It worked. Open the app's link; you should see the lab bench. |
| A **red X ✗** | Something failed and **nothing was published**. Click the row, then the step with the red X, to read the message. `MAINTAINING.md` section 5 explains the common ones. |

A failed publish never breaks the live app. Students keep the last version that passed every check.

---

## 4. Give another teacher access

To let another teacher edit the app on github.com:

1. They create a free GitHub account at https://github.com/signup and send you their **username**.
2. Open https://github.com/gerardforbes/mole-scale/settings/access and click **Add people**.
3. Type their username, pick them from the list, and click **Add to repository**.
   *What you should see:* they appear as "Pending invite".
4. They will get an email from GitHub. They click **View invitation**, then **Accept invitation**.
   *What they should see:* the repository opens, and pencil (edit) icons appear on its files.

From then on they can follow `MAINTAINING.md`.

**Moving the repository to the teacher's own account (optional):** under Settings → General → Danger Zone, **Transfer ownership** moves the whole project to them. The app's link would change to `https://<their username>.github.io/mole-scale/`. Every iPad would then need the new link added to its home screen, so plan this for a school break.

---

## 5. Add the app to an iPad home screen

Do this on each iPad (or let school IT do it for all of them; see step 6).

1. Open **Safari** and go to **https://gerardforbes.github.io/mole-scale/**.
   *What you should see:* the lab bench with the "What's a mole?" card.
2. Tap the **Share** button (the square with an arrow pointing up). It is at the top right of Safari on iPad.
3. Scroll down and tap **Add to Home Screen**. Check the name says **Mole Scale**, then tap **Add**.
   *What you should see:* a **Mole Scale** icon (a lab balance with a small yellow pile) on the home screen.
4. Tap the icon.
   *What you should see:* the app opens full-screen, with no Safari address bar.

After this first visit the app is saved on the iPad and **works without internet**.

---

## 6. What to ask school IT

If the school manages its iPads centrally (with a system such as Jamf, Mosyle, Intune, or Apple School Manager), send IT the message below. You can copy and paste it.

> Hello,
>
> I'd like students to use **Mole Scale**, a free chemistry web app for learning about the mole, on their school iPads.
>
> 1. **Please allow this site** in the web filter: `https://gerardforbes.github.io/mole-scale/`
>    The app is a set of static files hosted on GitHub Pages. It has no logins, no accounts, no ads, and **collects no student data of any kind**. Apart from loading its own files from that address, it makes no network connections. It works offline once loaded.
>
> 2. **Optional: please add it to every student iPad's home screen** using a **Web Clip** in our device management system, with these settings:
>    - **Label:** Mole Scale
>    - **URL:** `https://gerardforbes.github.io/mole-scale/`
>    - **Full screen:** on
>    - **Icon:** https://gerardforbes.github.io/mole-scale/apple-touch-icon.png (180 × 180 PNG)
>
> Thank you!

*What you should see afterwards:* the Mole Scale icon appears on the student iPads, and the link opens without a "blocked" page.
