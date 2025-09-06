// Script to test the complete authentication flow
// Run this with: node scripts/test-auth-flow.js

const { createClient } = require('@supabase/supabase-js');

// You'll need to replace these with your actual Supabase credentials
const SUPABASE_URL = 'your_supabase_project_url_here';
const SUPABASE_ANON_KEY = 'your_supabase_anon_key_here';

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

async function testAuthFlow() {
  try {
    console.log('🧪 Testing authentication flow...\n');

    // Test 1: Sign in with admin credentials
    console.log('1️⃣ Testing sign in...');
    const { data: signInData, error: signInError } = await supabase.auth.signInWithPassword({
      email: 'marcosjb78@gmail.com',
      password: '$Ranma312'
    });

    if (signInError) {
      console.error('❌ Sign in failed:', signInError.message);
      return;
    }

    console.log('✅ Sign in successful!');
    console.log('User ID:', signInData.user.id);
    console.log('Email:', signInData.user.email);

    // Test 2: Get user profile
    console.log('\n2️⃣ Testing user profile access...');
    const { data: profile, error: profileError } = await supabase
      .from('users')
      .select('*')
      .eq('id', signInData.user.id)
      .single();

    if (profileError) {
      console.error('❌ Profile access failed:', profileError.message);
    } else {
      console.log('✅ Profile access successful!');
      console.log('Profile:', {
        id: profile.id,
        email: profile.email,
        name: profile.name,
        created_at: profile.created_at
      });
    }

    // Test 3: Test favorites functionality
    console.log('\n3️⃣ Testing favorites functionality...');
    
    // Create a test favorite
    const testLocation = {
      id: 'test-location-1',
      title: 'Test Restaurant',
      category: 'fast_food',
      description: 'A test restaurant for testing favorites',
      image: 'https://images.pexels.com/photos/1581384/pexels-photo-1581384.jpeg',
      price: 25,
      distance: 2.3,
      rating: 4.5,
      address: '123 Test St, Test City, TC 12345',
      directionsUrl: 'https://maps.google.com'
    };

    const { data: favoriteData, error: favoriteError } = await supabase
      .from('favorites')
      .insert({
        user_id: signInData.user.id,
        location_id: testLocation.id,
        location_data: testLocation
      })
      .select()
      .single();

    if (favoriteError) {
      if (favoriteError.code === '23505') {
        console.log('✅ Favorite already exists (expected behavior)');
      } else {
        console.error('❌ Adding favorite failed:', favoriteError.message);
      }
    } else {
      console.log('✅ Favorite added successfully!');
      console.log('Favorite ID:', favoriteData.id);
    }

    // Get all favorites
    const { data: allFavorites, error: getFavoritesError } = await supabase
      .from('favorites')
      .select('*')
      .eq('user_id', signInData.user.id);

    if (getFavoritesError) {
      console.error('❌ Getting favorites failed:', getFavoritesError.message);
    } else {
      console.log(`✅ Retrieved ${allFavorites.length} favorites`);
    }

    // Test 4: Sign out
    console.log('\n4️⃣ Testing sign out...');
    const { error: signOutError } = await supabase.auth.signOut();

    if (signOutError) {
      console.error('❌ Sign out failed:', signOutError.message);
    } else {
      console.log('✅ Sign out successful!');
    }

    console.log('\n🎉 Authentication flow test complete!');

  } catch (error) {
    console.error('Unexpected error:', error);
  }
}

// Run the script
testAuthFlow();