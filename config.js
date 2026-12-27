// The only file to change when the VPN's control server gets a new address, or when
// there is an app to download.
//
// SERVER is the address that sign-ups are sent to, for example
// "https://vpn.example.com". It must start with https:// and have nothing after
// the name. If it is empty, the page says that sign-up is not open yet.
//
// This repository is public: never put a password, key or invitation code in it.
export const SERVER = "https://172.237.151.134:8443";

// Where people download the apps. Each one is the full https:// address
// of the file. "latest" always gives the newest release of this repository, so a new
// version needs no change here.
// While one is empty, the page tells people on that kind of device "coming soon".
export const WINDOWS_APP = "https://github.com/JustCallMeOpen/Opens-Onboarding/releases/latest/download/OpensVPN-Setup.exe";
export const ANDROID_APP = ""; // TODO: the .apk, when the Android app is built
