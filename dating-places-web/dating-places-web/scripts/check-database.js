// Script to check database setup and tables
// Run this with: node scripts/check-database.js

const { createClient } = require('@supabase/supabase-js');

// You'll need to replace these with your actual Supabase credentials
const SUPABASE_URL = 'your_supabase_project_url_here';
const SUPABASE_ANON_KEY = 'your_supabase_anon_key_here';

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

async function checkDatabase() {
  try {
    console.log('🔍 Checking database setup...\n');

    // Check if users table exists and has data
    console.log('📋 Checking users table...');
    const { data: users, error: usersError } = await supabase
      .from('users')
      .select('*')
      .limit(5);

    if (usersError) {
      console.error('❌ Error accessing users table:', usersError.message);
    } else {
      console.log(`✅ Users table accessible. Found ${users.length} users.`);
      if (users.length > 0) {
        console.log('Sample user:', {
          id: users[0].id,
          email: users[0].email,
          name: users[0].name,
          created_at: users[0].created_at
        });
      }
    }

    // Check if favorites table exists
    console.log('\n❤️ Checking favorites table...');
    const { data: favorites, error: favoritesError } = await supabase
      .from('favorites')
      .select('*')
      .limit(5);

    if (favoritesError) {
      console.error('❌ Error accessing favorites table:', favoritesError.message);
    } else {
      console.log(`✅ Favorites table accessible. Found ${favorites.length} favorites.`);
      if (favorites.length > 0) {
        console.log('Sample favorite:', {
          id: favorites[0].id,
          user_id: favorites[0].user_id,
          location_id: favorites[0].location_id,
          created_at: favorites[0].created_at
        });
      }
    }

    // Check RLS policies
    console.log('\n🔒 Checking Row Level Security...');
    
    // Try to access users table without authentication (should fail)
    const { data: unauthorizedUsers, error: unauthorizedError } = await supabase
      .from('users')
      .select('*');

    if (unauthorizedError && unauthorizedError.message.includes('row-level security')) {
      console.log('✅ RLS is working - unauthorized access blocked');
    } else if (unauthorizedUsers && unauthorizedUsers.length === 0) {
      console.log('✅ RLS is working - no data returned for unauthorized user');
    } else {
      console.log('⚠️ RLS might not be working properly');
    }

    console.log('\n🎯 Database check complete!');

  } catch (error) {
    console.error('Unexpected error:', error);
  }
}

// Run the script
checkDatabase();