
-- ==========================================
-- SMART NOTES - SUPABASE DATABASE SCHEMA & RLS
-- ==========================================

-- 1. PROFILES TABLE
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID REFERENCES auth.users ON DELETE CASCADE PRIMARY KEY,
  nickname TEXT,
  subject TEXT,
  degree TEXT,
  avatar_url TEXT,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public profiles are viewable by authenticated users" ON public.profiles
  FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "Users can insert their own profile" ON public.profiles
  FOR INSERT WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can update their own profile" ON public.profiles
  FOR UPDATE USING (auth.uid() = id);


-- 2. SUBJECTS TABLE (For Subject Names on Dashboard)
CREATE TABLE IF NOT EXISTS public.subjects (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users ON DELETE CASCADE NOT NULL,
  name TEXT NOT NULL,
  code TEXT,
  color TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

ALTER TABLE public.subjects ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own subjects" ON public.subjects
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own subjects" ON public.subjects
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own subjects" ON public.subjects
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own subjects" ON public.subjects
  FOR DELETE USING (auth.uid() = user_id);


-- 3. SAVED NOTES TABLE (Bulky Notes, Summaries, Key Points, Formulas & Photos)
CREATE TABLE IF NOT EXISTS public.saved_notes (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users ON DELETE CASCADE NOT NULL,
  subject_id UUID REFERENCES public.subjects(id) ON DELETE CASCADE,
  subject_name TEXT,
  topic TEXT NOT NULL,
  summary TEXT,
  key_points TEXT[],
  formulas TEXT[],
  photos TEXT[],
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

ALTER TABLE public.saved_notes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own saved notes" ON public.saved_notes
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own saved notes" ON public.saved_notes
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own saved notes" ON public.saved_notes
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own saved notes" ON public.saved_notes
  FOR DELETE USING (auth.uid() = user_id);


-- 4. DAILY TIMETABLES TABLE (Watch Logo Time Table Routine)
CREATE TABLE IF NOT EXISTS public.daily_timetables (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users ON DELETE CASCADE NOT NULL,
  date DATE NOT NULL,
  title TEXT NOT NULL,
  slots JSONB DEFAULT '[]'::jsonb,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  UNIQUE(user_id, date)
);

ALTER TABLE public.daily_timetables ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own timetables" ON public.daily_timetables
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own timetables" ON public.daily_timetables
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own timetables" ON public.daily_timetables
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own timetables" ON public.daily_timetables
  FOR DELETE USING (auth.uid() = user_id);


-- 5. MESSAGES TABLE (For Connections & Peer Chat)
CREATE TABLE IF NOT EXISTS public.messages (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  sender_id UUID REFERENCES auth.users ON DELETE CASCADE NOT NULL,
  receiver_id UUID REFERENCES auth.users ON DELETE CASCADE NOT NULL,
  content TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view messages sent to or by them" ON public.messages
  FOR SELECT USING (auth.uid() = sender_id OR auth.uid() = receiver_id);

CREATE POLICY "Users can insert messages as sender" ON public.messages
  FOR INSERT WITH CHECK (auth.uid() = sender_id);

