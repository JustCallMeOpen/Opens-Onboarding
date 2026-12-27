# Opens-Onboarding

The page where people who are invited to Open's VPN sign up. It asks only for an email
address. Once the control server has checked the invitation, the page shows a password
code. With it, the person chooses a password in the VPN app.

- Links look like `https://justcallmeopen.github.io/Opens-Onboarding/#invite=CODE`. The part after `#` is never sent to GitHub.
- The page sends the code and the email address straight to the VPN's control server, over HTTPS.
- The password code comes straight from the control server. The page keeps it only in the open tab, so a reload does not lose it.
- Opening the link again is safe. For 7 days, the same email address gets the same code, until a password is chosen.
- It never asks for a password, because [GitHub says](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits) that Pages sites shouldn't be used for sending passwords.
- `config.js` holds the address of the control server. Until it is filled in, the page says that sign-up is not open yet.
- The control server must know this page too. Set `VPN_ONBOARDING_URL` there to `https://justcallmeopen.github.io/Opens-Onboarding`.

## To do

- [ ] When the Android app is built, put the address of its `.apk` in `ANDROID_APP` in `config.js`.

The **Download VPN** step picks the right one for the visitor's device. Until an address is filled in, it says that the app is coming soon.

## Release a new Windows app

1. Build the installer in the `vpn-backend` repository with `app/build.sh`.
2. Make a new release here, with the version as its tag, such as `v1.2.0`. Attach the file under the name `OpensVPN-Setup.exe`.

The download button always points at the newest release, so nothing else changes.

## Put it online

In the repository's **Settings > Pages**, choose **Deploy from a branch**, then `main` and `/ (root)`.

## Try it on your computer

Run `python -m http.server 8000` in this folder and open <http://localhost:8000/>.

This repository is public. Never commit passwords, keys, invitation codes or VPN settings files.
