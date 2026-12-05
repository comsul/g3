// Settings that differ between installs. Loaded first.
//
// Google Drive backup: paste the OAuth client ID between the quotes (see GOOGLE_DRIVE.md).
// A client ID is public by design (it is sent to Google by every visitor's browser), so it is
// fine to commit. Set it to "" and the Drive buttons simply do not appear.
globalThis.G3_GOOGLE_CLIENT_ID = typeof globalThis.G3_GOOGLE_CLIENT_ID === "string" ? globalThis.G3_GOOGLE_CLIENT_ID : "184249450571-0p7reaor3it2fg0fjol07osp0p7qpt3m.apps.googleusercontent.com";
