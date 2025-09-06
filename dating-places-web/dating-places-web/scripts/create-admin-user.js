// Script to create an admin user in Supabase
// Run this with: node scripts/create-admin-user.js

const { createClient } = require('@supabase/supabase-js');

// You'll need to replace these with your actual Supabase credentials
const SUPABASE_URL = 'your_supabase_project_url_here';
const SUPABASE_SERVICE_ROLE_KEY = 'your_supabase_service_role_key_here'; // Use service role key for admin operations

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
  auth: {
    autoRefreshToken: false,
    persistSession: false
  }
});

async function createAdminUser() {
  try {
    console.log('Creating admin user...');
    
    // Create the user in Supabase Auth
    const { data: authData, error: authError } = await supabase.auth.admin.createUser({
      email: 'marcosjb78@gmail.com',
      password: '$Ranma312',
      email_confirm: true, // Skip email confirmation
      user_metadata: {
        name: 'Admin User'
      }
    });

    if (authError) {
      console.error('Error creating auth user:', authError);
      return;
    }

    console.log('✅ Admin user created successfully!');
    console.log('User ID:', authData.user.id);
    console.log('Email:', authData.user.email);
    
    // The user profile should be automatically created by our trigger
    // Let's verify it exists
    const { data: profileData, error: profileError } = await supabase
      .from('users')
      .select('*')
      .eq('id', authData.user.id)
      .single();

    if (profileError) {
      console.error('Error fetching user profile:', profileError);
      
      // If profile doesn't exist, create it manually
      console.log('Creating user profile manually...');
      const { data: manualProfile, error: manualError } = await supabase
        .from('users')
        .insert({
          id: authData.user.id,
          email: 'marcosjb78@gmail.com',
          name: 'Admin User'
        })
        .select()
        .single();

      if (manualError) {
        console.error('Error creating manual profile:', manualError);
      } else {
        console.log('✅ User profile created manually:', manualProfile);
      }
    } else {
      console.log('✅ User profile exists:', profileData);
    }

    console.log('\n🎉 Admin user setup complete!');
    console.log('You can now login with:');
    console.log('Email: marcosjb78@gmail.com');
    console.log('Password: $Ranma312');

  } catch (error) {
    console.error('Unexpected error:', error);
  }
}

// Run the script
createAdminUser();