// ⚙️ Connexion à la base Supabase du QG
// La clé "publishable" (sb_publishable_...) est faite pour être publique :
// c'est la base de données qui protège les données (voir supabase-setup.sql).
// ⚠️ Ne mets JAMAIS ici la clé "secret" / "service_role".

window.QG_CONFIG = {
  SUPABASE_URL: "https://gbeftzhyuoicgouceihd.supabase.co",
  SUPABASE_KEY: "sb_publishable_O9dTfFLAc1XY4XhdmiwRwA_CR__uSpy"
};
