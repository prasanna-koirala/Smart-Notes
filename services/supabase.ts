
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = (import.meta as any).env?.VITE_SUPABASE_URL || 'https://dgsohrtwwgzksupgdbsi.supabase.co';
const supabaseAnonKey = (import.meta as any).env?.VITE_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImRnc29ocnR3d2d6a3N1cGdkYnNpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODYxNjc2MjEsImV4cCI6MjEwMTc0MzYyMX0.PEqcwnbbweFpL7434HdeS2witrc_XwfKooNx6XaWEXU';

export const hasDatabaseConnection = !!(supabaseUrl && supabaseAnonKey && !supabaseUrl.includes('placeholder'));

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

