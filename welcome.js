// Makes an account from an invitation. The person only fills in a username or their
// email address.
// The control server checks the invitation, and answers with a secret code. With
// that code they choose their password in the app, so this page never sees a password.
//
// The link ends in #invite=CODE. Browsers never send the part after "#" to a website,
// so GitHub never sees the code. It goes straight to the control server.
import { SERVER, REPOSITORY, WINDOWS_FILE, ANDROID_FILE } from "./config.js?v=2";

const $ = (id) => document.getElementById(id);

// serverAddress checks the address in config.js, so a typing mistake there can
// never send someone's code without HTTPS. It returns "" if the address is wrong.
function serverAddress() {
  try {
    const address = new URL(SERVER);
    return address.protocol === "https:" ? address.origin : "";
  } catch {
    return ""; // empty, or not an address
  }
}

// ----- Downloads -------------------------------------------------------------

const releasesPage = `https://github.com/${REPOSITORY}/releases`;

// newestFile finds the newest public release that has a file with this name, and returns
// the address of that file. It returns "" if no release has it. Each app is looked up
// by itself, so a release with only one of the apps never breaks the other button.
function newestFile(releases, name) {
  const found = releases
    .filter((release) => !release.draft && !release.prerelease) // skip the test versions
    .filter((release) => release.assets.some((file) => file.name === name))
    .sort((a, b) => new Date(b.published_at) - new Date(a.published_at))[0]; // newest first
  return found ? `${releasesPage}/download/${encodeURIComponent(found.tag_name)}/${name}` : "";
}

// setButton makes a download button work. Without an address it says "coming soon".
// A link without "href" cannot be clicked.
function setButton(id, label, address) {
  const button = $(id);
  if (address) button.href = address;
  else button.removeAttribute("href");
  button.textContent = address ? label : `${label.split(" (")[0]}: coming soon`;
}

// showDownloads fills in the buttons, and shows the help for the device this page is
// open on. The browser says what it runs on in its "user agent", a line about itself.
async function showDownloads() {
  const device = navigator.userAgent;
  const android = /Android/i.test(device), iphone = /iPhone|iPad/i.test(device);
  $("windows-tip").hidden = android || iphone;

  // This address works without asking GitHub anything, so the Windows button always works.
  setButton("windows", "Windows (.exe)", `${releasesPage}/latest/download/${WINDOWS_FILE}`);
  try {
    // Ask GitHub for the list of releases. It is public, so this needs no password.
    const answer = await fetch(`https://api.github.com/repos/${REPOSITORY}/releases?per_page=100`,
      { signal: AbortSignal.timeout(10000) });
    if (!answer.ok) throw new Error("GitHub gave no list");
    const releases = await answer.json();
    const exe = newestFile(releases, WINDOWS_FILE), apk = newestFile(releases, ANDROID_FILE);
    if (exe) setButton("windows", "Windows (.exe)", exe);
    setButton("android", "Android (.apk)", apk);
    $("android-tip").hidden = !apk || !android;
  } catch {
    // GitHub allows only so many questions an hour per internet address, and everyone on
    // our VPN shares one. Then the button opens the list of releases instead.
    setButton("android", "Android (see all releases)", releasesPage);
    $("android-tip").hidden = !android;
  }
}

// invitationIn finds the code in what someone pasted: only the code, or the whole link.
// Chat apps sometimes break a long code into lines, so spaces inside it are removed.
function invitationIn(text) {
  const clean = text.replace(/[\s\u200b-\u200d\ufeff]/g, ""); // also spaces that nobody can see
  const mark = clean.lastIndexOf("#invite=");
  return mark < 0 ? clean : clean.slice(mark + "#invite=".length);
}

// The code that is in the link of this page, or "" if there is none.
const linkCode = () => invitationIn(new URLSearchParams(location.hash.slice(1)).get("invite") ?? "");

// ----- Remember the answer in this tab ---------------------------------------
// After a reload the same secret code is still there. The browser forgets it when
// the tab closes. Opening the link again also works: the control server gives the
// same code, for as long as no password is chosen.

function remember(joined) {
  try { sessionStorage.setItem("joined", JSON.stringify(joined)); } catch { /* switched off in this browser */ }
}

function remembered() {
  try {
    const joined = JSON.parse(sessionStorage.getItem("joined"));
    // Only for this invitation, and only while its code still works.
    const same = joined && (linkCode() === "" || joined.invitation === linkCode());
    return same && new Date(joined.until) > new Date() ? joined : null;
  } catch {
    return null;
  }
}

// ----- What the page shows ---------------------------------------------------

// joined is the answer to signing up. Without it, look if this tab remembers one.
function show(joined = remembered()) {
  const code = linkCode();
  const open = serverAddress() !== "";
  $("error").textContent = "";
  $("sign-up").hidden = !open || joined !== null;
  $("joined").hidden = joined === null || !joined.code;
  $("step-join").hidden = joined !== null; // done already
  $("title").textContent = joined ? "You're in" : "Welcome to Open's VPN";
  if (joined) return showJoined(joined);
  $("code").value = code;
  $("code-row").hidden = code !== ""; // nobody needs to look at it
  if (!open) $("text").textContent = "Sign-up is not open yet. Keep your link and try again later.";
  else if (code) $("text").textContent = "You're invited. Choose a username, or fill in your email address.";
  else $("text").textContent = "This VPN is by invitation only. Paste the code or link that Open sent you.";
}

function showJoined({ email, code, until }) {
  $("text").textContent = `Your account is ${email}. ` + (code
    ? "Use this code once in the app to choose your password."
    : "Ask Open for a secret code to sign in to the app.");
  $("password-code").value = code ?? "";
  $("copy").textContent = "Copy";
  const day = new Date(until).toLocaleString([], { weekday: "long", month: "long", day: "numeric", hour: "numeric", minute: "2-digit" });
  $("code-until").textContent = `It works until ${day}. Need it again, or on another computer? Open your invitation link there and fill in the same username or email address.`;
}

$("copy").addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText($("password-code").value);
    $("copy").textContent = "Copied";
  } catch {
    $("password-code").select(); // the browser said no, so the person can copy it by hand
    $("copy").textContent = "Press Ctrl+C";
  }
});

// ----- Joining ---------------------------------------------------------------

// post sends something to the control server and returns its answer.
async function post(path, body, token) {
  const headers = { "Content-Type": "application/json" };
  if (token) headers.Authorization = "Bearer " + token;
  const answer = await fetch(serverAddress() + path, {
    method: "POST", headers, body: body && JSON.stringify(body),
    signal: AbortSignal.timeout(20000), // give up after 20 seconds instead of waiting forever
  });
  const data = answer.status === 204 ? {} : await answer.json();
  return { status: answer.status, data };
}

// join asks for the account. If the connection drops, nobody knows whether the server
// got the request. Asking again is safe, because it gives the same answer.
async function join(body) {
  for (let tries = 1; ; tries++) {
    try {
      const answer = await post("/v1/auth/register", body);
      if (answer.status < 500 || tries === 3) return answer;
    } catch (error) {
      if (tries === 3) throw error;
    }
    await new Promise((resolve) => setTimeout(resolve, tries * 1000));
  }
}

const nameRules = "A username has 3 to 32 letters, numbers, dots, dashes or underscores, and starts with a letter or number. You can also fill in your full email address.";

// explain turns an error of the control server into advice.
function explain({ status, data }) {
  if (status === 410) return "This invitation does not work. If you joined with it before, fill in the same username or email address as then. Otherwise it is used already, too old, or meant for someone else. Ask Open for a new one.";
  if (data.code === "email_in_use") return "This username or email address is already taken. If the account is yours, sign in to the app with your password, or ask Open for a secret code. Otherwise choose another username.";
  if (status === 429) return "Too many attempts. Please wait 15 minutes.";
  // The control server also checks the name, and gives this answer if it breaks the rules.
  if (data.code === "invalid_account_name") return nameRules;
  if (status === 400) return "Please check your username or email address, and the invitation code.";
  return "Something went wrong. Please try again in a few minutes.";
}

$("sign-up").addEventListener("submit", async (event) => {
  event.preventDefault(); // stay on this page
  const email = $("email").value.trim(), invitation = invitationIn($("code").value);
  $("send").disabled = true; // so a double click cannot send it twice
  $("send").textContent = "Checking your invitation…";
  $("error").textContent = "";
  try {
    const answer = await join({ invitation_code: invitation, email });
    if (answer.status === 201) {
      // The answer also signs this browser in, which this page does not need.
      post("/v1/auth/logout", undefined, answer.data.access_token).catch(() => {});
      const joined = { invitation, email, code: answer.data.password_code, until: answer.data.password_code_expires_at };
      if (joined.code) remember(joined);
      show(joined);
      $("title").focus(); // tell screen readers that the page changed
    } else {
      $("error").textContent = explain(answer);
    }
  } catch {
    $("error").textContent = "Cannot reach the server. Check your internet connection and try again.";
  }
  $("send").disabled = false;
  $("send").textContent = "Join";
});

addEventListener("hashchange", () => show());
show();
showDownloads();
