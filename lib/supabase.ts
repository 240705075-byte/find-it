import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = 'https://sbuvoqekegriybfbzweu.supabase.co/rest/v1/';
const SUPABASE_ANON_KEY = 'sb_publishable_P9lUjpLspC_eEWmszxjU6g_YEJ9Ai6w';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY); 