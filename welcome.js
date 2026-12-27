// Makes an account from an invitation. The person only fills in their email address.
//
// The link ends in #invite=CODE. Browsers never send the part after "#" to a website,
// so GitHub never sees the code. It goes straight to the control server.
import { SERVER, WINDOWS_APP, ANDROID_APP } from "./config.js";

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

// showDownload offers the app that fits the device this page is open on. The browser
// says what it runs on in its "user agent", a line of text about itself.
function showDownload() {
  const device = navigator.userAgent;
  const [name, app] = /Android/i.test(device) ? ["Android", ANDROID_APP]
    : /Windows/i.test(device) ? ["Windows", WINDOWS_APP]
    : ["", ""]; // such as an iPhone or a Mac, which we have no app for
  const ready = app.startsWith("https://"); // never offer a download without HTTPS
  $("download").hidden = !ready;
  if (ready) $("download").href = app;
  if (name === "") $("download-text").textContent = "The app is for Windows and Android. Open this page on one of those.";
  else $("download-text").textContent = ready ? `Get the app for ${name}.` : `The ${name} app is coming soon.`;
}

function show() {
  const code = (new URLSearchParams(location.hash.slice(1)).get("invite") ?? "").trim();
  const open = serverAddress() !== "";
  $("sign-up").hidden = !open;
  $("code").value = code;
  $("code-row").hidden = code !== ""; // nobody needs to look at it
  if (!open) $("text").textContent = "Sign-up is not open yet. Keep your link and try again later.";
  else if (code) $("text").textContent = "You're invited. Fill in your email address to join.";
  else $("text").textContent = "This VPN is by invitation only. Paste the code that Open sent you.";
}

// post sends something to the control server and returns its answer.
async function post(path, body, token) {
  const headers = { "Content-Type": "application/json" };
  if (token) headers.Authorization = "Bearer " + token;
  const answer = await fetch(serverAddress() + path, { method: "POST", headers, body: body && JSON.stringify(body) });
  const data = answer.status === 204 ? {} : await answer.json().catch(() => ({}));
  return { status: answer.status, data };
}

// explain turns an error of the control server into advice.
function explain({ status, data }) {
  if (status === 410) return "This invitation does not work. It may be used already, too old, or meant for another email address.";
  if (status === 429) return "Too many attempts. Please wait 15 minutes.";
  if (data.code === "email_in_use") return "This email address already has an account.";
  return data.title || "Something went wrong. Please try again later.";
}

$("sign-up").addEventListener("submit", async (event) => {
  event.preventDefault(); // stay on this page
  const email = $("email").value.trim();
  $("send").disabled = true; // so a double click cannot send it twice
  $("error").textContent = "";
  try {
    const answer = await post("/v1/auth/register", { invitation_code: $("code").value.trim(), email });
    if (answer.status === 201) {
      // The answer also signs this browser in, which this page does not need.
      post("/v1/auth/logout", undefined, answer.data.access_token).catch(() => {});
      history.replaceState(null, "", location.pathname); // the used code can go
      $("sign-up").hidden = true;
      $("title").textContent = "You're in";
      $("text").textContent = `Your account is ${email}. Open will contact you about your devices.`;
      return;
    }
    $("error").textContent = explain(answer);
  } catch {
    $("error").textContent = "Cannot reach the server. Check your internet connection and try again.";
  }
  $("send").disabled = false;
});

addEventListener("hashchange", show);
show();
showDownload();
