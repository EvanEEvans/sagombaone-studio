CREATE INDEX IF NOT EXISTS idx_tracks_user_id ON tracks(user_id);
CREATE INDEX IF NOT EXISTS idx_vocal_layers_track_id ON vocal_layers(track_id);
CREATE INDEX IF NOT EXISTS idx_export_jobs_user_id ON export_jobs(user_id);
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE voice_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE albums ENABLE ROW LEVEL SECURITY;
ALTER TABLE tracks ENABLE ROW LEVEL SECURITY;
ALTER TABLE vocal_layers ENABLE ROW LEVEL SECURITY;
ALTER TABLE export_jobs ENABLE ROW LEVEL SECURITY;
ALTER TABLE usage_logs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own profile" ON profiles FOR ALL USING (auth.uid() = id);
CREATE POLICY "own voice profiles" ON voice_profiles FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "own albums" ON albums FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "own tracks" ON tracks FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "own vocal layers" ON vocal_layers FOR ALL USING (EXISTS (SELECT 1 FROM tracks WHERE tracks.id = vocal_layers.track_id AND tracks.user_id = auth.uid()));
CREATE POLICY "own export jobs" ON export_jobs FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "own usage logs" ON usage_logs FOR SELECT USING (auth.uid() = user_id);
CREATE OR REPLACE FUNCTION handle_new_user() RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  INSERT INTO public.profiles (id, email, display_name)
  VALUES (NEW.id, NEW.email, COALESCE(NEW.raw_user_meta_data->>'display_name', split_part(NEW.email,'@',1)))
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created AFTER INSERT ON auth.users FOR EACH ROW EXECUTE FUNCTION handle_new_user();
