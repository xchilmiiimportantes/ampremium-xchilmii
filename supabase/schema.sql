-- Jalankan script ini di SQL Editor Supabase jika ingin menyimpan statistik & log panel
CREATE TABLE IF NOT EXISTS panel_stats (
  id INT PRIMARY KEY DEFAULT 1,
  total_visits BIGINT NOT NULL DEFAULT 1428,
  active_users BIGINT NOT NULL DEFAULT 1428,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

INSERT INTO panel_stats (id, total_visits, active_users)
VALUES (1, 1428, 1428)
ON CONFLICT (id) DO NOTHING;

CREATE TABLE IF NOT EXISTS panel_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  level TEXT NOT NULL,
  message TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
