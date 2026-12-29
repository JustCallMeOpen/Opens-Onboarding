// The only file to change when the VPN's control server gets a new address, or when
// an app's file gets another name.
//
// SERVER is the address that sign-ups are sent to, for example
// "https://vpn.example.com". It must start with https:// and have nothing after
// the name. If it is empty, the page says that sign-up is not open yet.
//
// This repository is public: never put a password, key or invitation code in it.
export const SERVER = "https://172.237.151.134:8443";

// The downloads come from the releases of this repository. For each app, the page takes
// the newest release that has a file with exactly this name, so a new version needs no
// change here. Releases marked as "pre-release" are skipped: those are for testing.
// While no release has the file, the page says "coming soon".
export const REPOSITORY = "JustCallMeOpen/Opens-Onboarding";
export const WINDOWS_FILE = "OpensVPN-Setup.exe";
export const ANDROID_FILE = "OpensVPN.apk";
