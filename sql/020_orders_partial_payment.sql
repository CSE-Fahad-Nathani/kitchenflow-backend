-- Add partial payment tracking to standard orders
ALTER TABLE orders
ADD COLUMN IF NOT EXISTS paid_amount NUMERIC(10, 2) NOT NULL DEFAULT 0;

-- Backfill already-paid orders so paid_amount matches total_amount
UPDATE orders
SET paid_amount = total_amount
WHERE is_paid = TRUE AND paid_amount = 0;
