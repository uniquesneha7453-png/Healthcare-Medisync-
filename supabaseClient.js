
import { createClient } from "@supabase/supabase-js";

const supabaseUrl =
  "https://kzydvldercvrigxdzrpo.supabase.co";

// Use the matching publishable key from THIS Supabase project.
const supabaseAnonKey = "YOUR_MATCHING_SUPABASE_PUBLISHABLE_KEY";

export const supabase = createClient(
  supabaseUrl,
  supabaseAnonKey
);
