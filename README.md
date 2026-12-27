# Opens-Onboarding

The page where people who are invited to Open's VPN sign up. It asks only for an email
address. The owner does the rest, such as limits and devices.

- Links look like `https://justcallmeopen.github.io/Opens-Onboarding/#invite=CODE`. The part after `#` is never sent to GitHub.
- The page sends the code and the email address straight to the VPN's control server, over HTTPS.
- It never asks for a password, because [GitHub says](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits) that Pages sites shouldn't be used for sending passwords.
- `config.js` holds the address of the control server. Until it is filled in, the page says that sign-up is not open yet.
- The control server must know this page too. Set `VPN_ONBOARDING_URL` there to `https://justcallmeopen.github.io/Opens-Onboarding`.

## To do

- [ ] When the Windows app is built, put the address of its `.exe` in `WINDOWS_APP` in `config.js`.
- [ ] When the Android app is built, put the address of its `.apk` in `ANDROID_APP` in `config.js`.

The **Download VPN** step picks the right one for the visitor's device. Until an address is filled in, it says that the app is coming soon.

## Put it online

In the repository's **Settings > Pages**, choose **Deploy from a branch**, then `main` and `/ (root)`.

## Try it on your computer

Run `python -m http.server 8000` in this folder and open <http://localhost:8000/>.

This repository is public. Never commit passwords, keys, invitation codes or VPN settings files.
