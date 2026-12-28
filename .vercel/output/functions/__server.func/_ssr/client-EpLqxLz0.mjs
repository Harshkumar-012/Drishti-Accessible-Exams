import { t as createClient } from "../_libs/supabase__supabase-js.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/client-EpLqxLz0.js
var supabaseUrl = "https://ghcnpzrsjoqalhrmjzjc.supabase.co";
var supabaseKey = "sb_publishable_hrMkKDAvP2uKvgJJNphQ3A_2Zt6E-XL";
console.log("Supabase URL:", supabaseUrl);
console.log("Key available:", Boolean(supabaseKey));
var supabase = createClient(supabaseUrl, supabaseKey);
//#endregion
export { supabase as t };
