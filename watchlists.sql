BEGIN;

CREATE TABLE IF NOT EXISTS watchlists (
  id          BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  user_id     BIGINT      NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name        TEXT        NOT NULL CHECK (length(name) BETWEEN 1 AND 50),
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (user_id, name)
);

ALTER TABLE watchlist_items
  ADD COLUMN IF NOT EXISTS watchlist_id BIGINT REFERENCES watchlists(id) ON DELETE CASCADE;

INSERT INTO watchlists (user_id, name)
SELECT DISTINCT user_id, 'Katselulista' FROM watchlist_items
ON CONFLICT (user_id, name) DO NOTHING;

UPDATE watchlist_items wi
SET watchlist_id = w.id
FROM watchlists w
WHERE w.user_id = wi.user_id
  AND w.name = 'Katselulista'
  AND wi.watchlist_id IS NULL;

ALTER TABLE watchlist_items ALTER COLUMN watchlist_id SET NOT NULL;
ALTER TABLE watchlist_items DROP CONSTRAINT IF EXISTS watchlist_items_pkey;
ALTER TABLE watchlist_items ADD PRIMARY KEY (watchlist_id, movie_id);

COMMIT;