import pool from "../database/db.js";
import { fetchRevenueSourceData } from "./dashboardService.js";
import {
  applyCalendarBillToDaily,
  applyDatewiseToDaily,
  applyMonthlyTiffinToDaily,
  applyStandardOrdersToDaily,
  createDailyMap,
} from "./dashboardRevenueHelpers.js";

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

const normalizeText = (value) =>
  String(value || "")
    .trim()
    .replace(/\s+/g, " ");

const keyOf = (value) => normalizeText(value).toLowerCase();

const toQuantity = (value) => {
  const qty = Number(value);
  if (!Number.isFinite(qty) || qty <= 0) return 0;
  return Math.round(qty * 100) / 100;
};

const addQuantity = (current, next) =>
  Math.round((Number(current || 0) + Number(next || 0)) * 100) / 100;

const nextDate = (date) => {
  const [year, month, day] = String(date).split("-").map(Number);
  const next = new Date(year, month - 1, day + 1);
  const yyyy = next.getFullYear();
  const mm = String(next.getMonth() + 1).padStart(2, "0");
  const dd = String(next.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
};

const getDayRevenue = async (date) => {
  const rangeEnd = nextDate(date);
  const source = await fetchRevenueSourceData(date, rangeEnd);
  const map = createDailyMap();

  applyStandardOrdersToDaily(source.orders, map, date, rangeEnd);
  applyMonthlyTiffinToDaily(source.tiffinBills, map, date, rangeEnd);
  applyDatewiseToDaily(source.datewiseBills, map, date, rangeEnd);
  applyCalendarBillToDaily(source.calendarBills, map, date, rangeEnd);

  return Number(Number(map.get(date)?.total_revenue || 0).toFixed(2));
};

const fetchStandardItems = (date) =>
  pool.query(
    `
      SELECT
        oi.dish_name,
        oi.variant_name,
        oi.quantity
      FROM orders o
      JOIN order_items oi
        ON oi.order_id = o.order_id
      WHERE
        o.is_deleted = FALSE
        AND DATE(o.delivery_datetime) = $1::date;
    `,
    [date]
  );

const fetchTiffinItems = (date) =>
  pool.query(
    `
      SELECT
        d.dish_name,
        d.variant_name,
        d.quantity
      FROM monthly_tiffin_bills b
      JOIN monthly_tiffin_bill_dishes d
        ON d.bill_id = b.bill_id
      WHERE
        b.is_deleted = FALSE
        AND b.from_date <= $1::date
        AND b.to_date >= $1::date
        AND NOT EXISTS (
          SELECT 1
          FROM monthly_tiffin_excluded_dates e
          WHERE
            e.bill_id = b.bill_id
            AND e.excluded_date = $1::date
        )

      UNION ALL

      SELECT
        b.dish_name,
        b.variant_name,
        COALESCE(b.quantity, 1) AS quantity
      FROM monthly_tiffin_bills b
      WHERE
        b.is_deleted = FALSE
        AND b.from_date <= $1::date
        AND b.to_date >= $1::date
        AND b.dish_name IS NOT NULL
        AND NOT EXISTS (
          SELECT 1
          FROM monthly_tiffin_bill_dishes d
          WHERE d.bill_id = b.bill_id
        )
        AND NOT EXISTS (
          SELECT 1
          FROM monthly_tiffin_excluded_dates e
          WHERE
            e.bill_id = b.bill_id
            AND e.excluded_date = $1::date
        );
    `,
    [date]
  );

const fetchDatewiseItems = (date) =>
  pool.query(
    `
      SELECT
        i.dish_name,
        i.variant_name,
        i.quantity
      FROM datewise_bills b
      JOIN datewise_bill_days d
        ON d.bill_id = b.bill_id
      JOIN datewise_bill_items i
        ON i.day_id = d.day_id
      WHERE
        b.is_deleted = FALSE
        AND d.bill_date = $1::date;
    `,
    [date]
  );

const fetchCalendarItems = (date) =>
  pool.query(
    `
      SELECT
        d.dish_name,
        NULL AS variant_name,
        d.quantity
      FROM calendar_bills b
      JOIN calendar_bill_dishes d
        ON d.bill_id = b.bill_id
      JOIN calendar_bill_dish_dates dd
        ON dd.dish_entry_id = d.dish_entry_id
      WHERE
        b.is_deleted = FALSE
        AND dd.service_date = $1::date;
    `,
    [date]
  );

const mergeKitchenItems = (rows) => {
  const dishes = new Map();

  for (const row of rows) {
    const dishName = normalizeText(row.dish_name);
    const quantity = toQuantity(row.quantity);
    if (!dishName || quantity <= 0) continue;

    const dishKey = keyOf(dishName);
    const variantName = normalizeText(row.variant_name);
    const variantKey = keyOf(variantName);

    if (!dishes.has(dishKey)) {
      dishes.set(dishKey, {
        dish_name: dishName,
        variants: new Map(),
      });
    }

    const dish = dishes.get(dishKey);
    const existing = dish.variants.get(variantKey);

    if (existing) {
      existing.quantity = addQuantity(existing.quantity, quantity);
    } else {
      dish.variants.set(variantKey, {
        variant_name: variantName,
        quantity,
      });
    }
  }

  return [...dishes.values()]
    .map((dish) => {
      const variants = [...dish.variants.values()].sort((a, b) => {
        if (!a.variant_name && b.variant_name) return -1;
        if (a.variant_name && !b.variant_name) return 1;
        return a.variant_name.localeCompare(b.variant_name, "en", {
          sensitivity: "base",
        });
      });

      const total_quantity = variants.reduce(
        (sum, variant) => addQuantity(sum, variant.quantity),
        0
      );

      return {
        dish_name: dish.dish_name,
        total_quantity,
        variants,
      };
    })
    .sort((a, b) =>
      a.dish_name.localeCompare(b.dish_name, "en", { sensitivity: "base" })
    );
};

export const getKitchenList = async (date) => {
  if (!DATE_RE.test(String(date || ""))) {
    const error = new Error("date must be YYYY-MM-DD.");
    error.status = 400;
    throw error;
  }

  const [standard, tiffin, datewise, calendar, dayTotalAmount] =
    await Promise.all([
      fetchStandardItems(date),
      fetchTiffinItems(date),
      fetchDatewiseItems(date),
      fetchCalendarItems(date),
      getDayRevenue(date),
    ]);

  const dishes = mergeKitchenItems([
    ...standard.rows,
    ...tiffin.rows,
    ...datewise.rows,
    ...calendar.rows,
  ]);

  return {
    date,
    dish_count: dishes.length,
    item_count: dishes.reduce((sum, dish) => sum + dish.variants.length, 0),
    day_total_amount: dayTotalAmount,
    dishes,
  };
};
