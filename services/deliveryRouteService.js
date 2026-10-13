import pool from "../database/db.js";

const todayKey = () => {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
};

const isValidDate = (value) => /^\d{4}-\d{2}-\d{2}$/.test(String(value || ""));

const normalizeSnapshot = (row) => {
  if (!row) return null;
  return {
    date: row.route_date,
    rankedIds: Array.isArray(row.ranked_ids) ? row.ranked_ids : [],
    completedIds: Array.isArray(row.completed_ids) ? row.completed_ids : [],
    manualStops: Array.isArray(row.manual_stops) ? row.manual_stops : [],
    customerCache:
      row.customer_cache && typeof row.customer_cache === "object"
        ? row.customer_cache
        : {},
    updated_at: row.updated_at || null,
  };
};

/** Drop snapshots from previous days. */
export const deletePastDeliveryRouteSnapshots = async () => {
  const today = todayKey();
  await pool.query(
    `DELETE FROM delivery_route_snapshots WHERE route_date < $1::date;`,
    [today]
  );
};

export const getDeliveryRouteSnapshot = async (routeDate) => {
  const date = isValidDate(routeDate) ? routeDate : todayKey();
  await deletePastDeliveryRouteSnapshots();

  const result = await pool.query(
    `
      SELECT
        route_date,
        ranked_ids,
        completed_ids,
        manual_stops,
        customer_cache,
        updated_at
      FROM delivery_route_snapshots
      WHERE route_date = $1::date;
    `,
    [date]
  );

  return normalizeSnapshot(result.rows[0] || null);
};

export const upsertDeliveryRouteSnapshot = async (routeDate, payload = {}) => {
  const date = isValidDate(routeDate) ? routeDate : todayKey();
  await deletePastDeliveryRouteSnapshots();

  const rankedIds = Array.isArray(payload.rankedIds) ? payload.rankedIds : [];
  const completedIds = Array.isArray(payload.completedIds)
    ? payload.completedIds
    : [];
  const manualStops = Array.isArray(payload.manualStops)
    ? payload.manualStops
    : [];
  const customerCache =
    payload.customerCache && typeof payload.customerCache === "object"
      ? payload.customerCache
      : {};

  const result = await pool.query(
    `
      INSERT INTO delivery_route_snapshots (
        route_date,
        ranked_ids,
        completed_ids,
        manual_stops,
        customer_cache,
        updated_at
      )
      VALUES (
        $1::date,
        $2::jsonb,
        $3::jsonb,
        $4::jsonb,
        $5::jsonb,
        CURRENT_TIMESTAMP
      )
      ON CONFLICT (route_date) DO UPDATE SET
        ranked_ids = EXCLUDED.ranked_ids,
        completed_ids = EXCLUDED.completed_ids,
        manual_stops = EXCLUDED.manual_stops,
        customer_cache = EXCLUDED.customer_cache,
        updated_at = CURRENT_TIMESTAMP
      RETURNING
        route_date,
        ranked_ids,
        completed_ids,
        manual_stops,
        customer_cache,
        updated_at;
    `,
    [
      date,
      JSON.stringify(rankedIds),
      JSON.stringify(completedIds),
      JSON.stringify(manualStops),
      JSON.stringify(customerCache),
    ]
  );

  return normalizeSnapshot(result.rows[0]);
};
