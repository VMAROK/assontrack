// Supabase connection for syncing your logs between devices.
// The anon key is meant to be public: the database's row-level security
// (see supabase.sql) only ever lets a signed-in user read and write their own row.
// Where accounts live: "dropbox" = in each user's own Dropbox (src/core/cloud-dropbox.js); "supabase" = the database below (also put its script back in index.html).
// The Dropbox app key is public too; the app secret is never used or needed.
window.AOT_CONFIG = {
  cloud: "dropbox",
  dropboxKey: "2i2xn51hyub7c82",
  supabaseUrl: "https://yfrbebtwirsbqfyextbp.supabase.co",
  supabaseAnonKey: "sb_publishable_zw0k2X6OuFsxi8w35QqhFA_6TZPP4QE"
};
