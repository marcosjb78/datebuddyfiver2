/*
  # Add home address column to users table

  1. Changes
    - Add `home_address` JSONB column to `users` table
    - Column stores address information as JSON object with street, city, state, zipCode fields

  2. Security
    - Column follows existing RLS policies on users table
    - Users can only update their own home address
*/

-- Add home_address column to users table
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'users' AND column_name = 'home_address'
  ) THEN
    ALTER TABLE users ADD COLUMN home_address JSONB DEFAULT NULL;
  END IF;
END $$;