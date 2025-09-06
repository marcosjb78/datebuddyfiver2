/*
  # Add visited places tracking

  1. New Tables
    - `visited_places`
      - `id` (uuid, primary key)
      - `user_id` (uuid, references users.id)
      - `location_id` (text)
      - `location_data` (jsonb)
      - `visited_at` (timestamp)
      - `visit_count` (integer, default 1)

  2. Security
    - Enable RLS on `visited_places` table
    - Add policies for authenticated users to manage their own visited places

  3. Indexes
    - Add indexes for performance on user_id and location_id
*/

-- Create visited_places table
CREATE TABLE IF NOT EXISTS visited_places (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  location_id text NOT NULL,
  location_data jsonb NOT NULL,
  visited_at timestamptz DEFAULT now(),
  visit_count integer DEFAULT 1,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE(user_id, location_id)
);

-- Enable Row Level Security
ALTER TABLE visited_places ENABLE ROW LEVEL SECURITY;

-- Create policies for visited_places table
CREATE POLICY "Users can read own visited places"
  ON visited_places
  FOR SELECT
  TO authenticated
  USING (auth.uid()::text = user_id::text);

CREATE POLICY "Users can insert own visited places"
  ON visited_places
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid()::text = user_id::text);

CREATE POLICY "Users can update own visited places"
  ON visited_places
  FOR UPDATE
  TO authenticated
  USING (auth.uid()::text = user_id::text)
  WITH CHECK (auth.uid()::text = user_id::text);

CREATE POLICY "Users can delete own visited places"
  ON visited_places
  FOR DELETE
  TO authenticated
  USING (auth.uid()::text = user_id::text);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_visited_places_user_id ON visited_places(user_id);
CREATE INDEX IF NOT EXISTS idx_visited_places_location_id ON visited_places(location_id);
CREATE INDEX IF NOT EXISTS idx_visited_places_visited_at ON visited_places(visited_at);

-- Add trigger for updating updated_at timestamp
DROP TRIGGER IF EXISTS update_visited_places_updated_at ON visited_places;
CREATE TRIGGER update_visited_places_updated_at
  BEFORE UPDATE ON visited_places
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();