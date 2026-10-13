-- Daily delivery route sequence snapshot (one row per calendar day)
CREATE TABLE IF NOT EXISTS delivery_route_snapshots (
    route_date DATE PRIMARY KEY,

    ranked_ids JSONB NOT NULL DEFAULT '[]'::jsonb,
    completed_ids JSONB NOT NULL DEFAULT '[]'::jsonb,
    manual_stops JSONB NOT NULL DEFAULT '[]'::jsonb,
    customer_cache JSONB NOT NULL DEFAULT '{}'::jsonb,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_delivery_route_snapshots_updated_at
  ON delivery_route_snapshots(updated_at DESC);
