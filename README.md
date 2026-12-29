# Opens-Onboarding

The page where people who are invited to Open's VPN sign up. It asks only for a username
or an email address. Once the control server has checked the invitation, the page shows a secret
code. With it, the person chooses a password in the VPN app.

- Links look like `https://justcallmeopen.github.io/Opens-Onboarding/#invite=CODE`. The part after `#` is never sent to GitHub.
- The page sends the code and the username or email address straight to the VPN's control server, over HTTPS.
- The secret code comes straight from the control server. The page keeps it only in the open tab, so a reload does not lose it.
- Opening the link again is safe. For 7 days, the same username or email address gets the same code, until a password is chosen.
- It never asks for a password, because [GitHub says](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits) that Pages sites shouldn't be used for sending passwords.
- `config.js` holds the address of the control server. Until it is filled in, the page says that sign-up is not open yet.
- The control server must know this page too. Set `VPN_ONBOARDING_URL` there to `https://justcallmeopen.github.io/Opens-Onboarding`.

## Downloads

The page has a button for Windows, one for Android, and "iOS: coming soon". For each app it asks GitHub for the newest release here that has the right file. So each app has its own releases, and releasing one never changes the other. Releases marked as **pre-release** are skipped. Until a release has the Android file, that button says "coming soon".

| | Windows | Android |
|---|---|---|
| Exact file name | `OpensVPN-Setup.exe` | `OpensVPN.apk` |
| Tag, for example | `1.3.1` | `android-1.0.0` |
| Set as a pre-release | No | No |
| Set as the latest release | **Yes** | **No** |

"Latest" stays with Windows, because the page falls back to that release when GitHub does not answer.

Build the files in the `vpn-backend` repository. Never attach a trial `.apk` under the name `OpensVPN.apk`: it has another app id and signing key, so the real app could not update it.

## Put it online

In the repository's **Settings > Pages**, choose **Deploy from a branch**, then `main` and `/ (root)`.

## Try it on your computer

Run `python -m http.server 8000` in this folder and open <http://localhost:8000/>.

This repository is public. Never commit passwords, keys, invitation codes or VPN settings files.
