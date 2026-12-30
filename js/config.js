/* Adresse et clé publique Supabase, connexion à la base */
// ===== Configuration : colle ici les infos de ton projet Supabase =====
const SUPABASE_URL="https://mkzpifxrhpvjmilfxkcv.supabase.co";
const SUPABASE_ANON_KEY="sb_publishable_gtdvQwTbsJrsFqxB3uRgnQ_FdgLalJF";
// =======================================================================
const configured=/^https:\/\//.test(SUPABASE_URL)&&SUPABASE_ANON_KEY.length>20;
const sb=configured&&window.supabase?window.supabase.createClient(SUPABASE_URL,SUPABASE_ANON_KEY):null;
