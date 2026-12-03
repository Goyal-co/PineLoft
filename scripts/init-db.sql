CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE IF NOT EXISTS bookings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  villa_id text NOT NULL,
  check_in date NOT NULL,
  check_out date NOT NULL,
  guest_name text NOT NULL,
  guest_email text NOT NULL,
  guest_phone text NOT NULL,
  total_price numeric NOT NULL DEFAULT 0,
  payment_status text NOT NULL DEFAULT 'pending',
  hold_expires_at timestamptz,
  razorpay_order_id text,
  razorpay_payment_id text,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE bookings ADD COLUMN IF NOT EXISTS hold_expires_at timestamptz;

CREATE TABLE IF NOT EXISTS contact_submissions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  email text NOT NULL,
  phone text,
  message text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS villas (
  id text PRIMARY KEY,
  name text NOT NULL
);

INSERT INTO villas (id, name) VALUES
  ('a28724b5-42cd-437c-b3ef-92e63ef4b4ae', 'Villa 1'),
  ('2e959d55-8da9-46f1-8efa-e26d4a41b39f', 'Villa 2')
ON CONFLICT (id) DO NOTHING;

CREATE INDEX IF NOT EXISTS bookings_villa_dates_idx ON bookings (villa_id, check_in, check_out);
CREATE INDEX IF NOT EXISTS bookings_status_idx ON bookings (payment_status);
