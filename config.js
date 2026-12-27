// The only file to change when the VPN's control server gets a new address, or when
// there is an app to download.
//
// SERVER is the address that sign-ups are sent to, for example
// "https://vpn.example.com". It must start with https:// and have nothing after
// the name. If it is empty, the page says that sign-up is not open yet.
//
// This repository is public: never put a password, key or invitation code in it.
export const SERVER = "https://172.237.151.134:8443";

// TODO: fill these in when the apps are built. Each one is the full https:// address
// of the file, for example of a file in this repository's GitHub releases.
// While one is empty, the page tells people on that kind of device "coming soon".
export const WINDOWS_APP = ""; // the .exe for Windows
export const ANDROID_APP = ""; // the .apk for Android
