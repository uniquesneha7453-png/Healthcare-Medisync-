import { createClient } from "@supabase/supabase-js";

const supabaseUrl =
  "https://kzydvldercvrigxdzrpo.supabase.co";

const supabaseAnonKey = "PASTE_THE_KEY_YOU_JUST_SHARED_HERE";

export const supabase = createClient(
  supabaseUrl,
  supabaseAnonKey
);
