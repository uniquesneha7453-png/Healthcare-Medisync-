import { createClient } from "@supabase/supabase-js";

const supabaseUrl =
  "https://sqbllinuivmepivxmdhb.supabase.co";

const supabaseAnonKey =
  "sb_publishable_TKNOLSw-tx-ik8Yp-SWagw_ItjuJMx2";

export const supabase = createClient(
  supabaseUrl,
  supabaseAnonKey
);