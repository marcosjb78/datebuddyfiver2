# Supabase Setup Instructions

## Current Status
Your Dating Places app has been successfully integrated with Supabase for user authentication and favorites storage.

## What's Been Set Up

### 1. Database Schema
- ✅ **users** table with user profiles
- ✅ **favorites** table with user favorites
- ✅ Row Level Security (RLS) policies
- ✅ Automatic user profile creation trigger
- ✅ Database indexes for performance

### 2. Authentication System
- ✅ Email/password authentication
- ✅ Password reset functionality
- ✅ User profile management
- ✅ Real-time auth state management

### 3. Favorites System
- ✅ Add/remove favorites
- ✅ Real-time favorites sync
- ✅ User-specific favorites with RLS

## Required Environment Variables

Add these to your `.env` file:

```env
EXPO_PUBLIC_SUPABASE_URL=your_supabase_project_url_here
EXPO_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key_here
```

## How to Get Your Supabase Credentials

1. Go to [supabase.com](https://supabase.com) and sign in
2. Select your Dating Places project
3. Go to **Settings** → **API**
4. Copy the **Project URL** and **anon/public key**

## Creating the Admin User

### Option 1: Using the Script (Recommended)

1. Update the credentials in `scripts/create-admin-user.js`:
   ```javascript
   const SUPABASE_URL = 'your_actual_supabase_url';
   const SUPABASE_SERVICE_ROLE_KEY = 'your_service_role_key'; // From Settings → API
   ```

2. Run the script:
   ```bash
   node scripts/create-admin-user.js
   ```

### Option 2: Using Supabase Dashboard

1. Go to **Authentication** → **Users** in your Supabase dashboard
2. Click **Add user**
3. Enter:
   - Email: `marcosjb78@gmail.com`
   - Password: `$Ranma312`
   - Confirm password: `$Ranma312`
   - Auto Confirm User: ✅ (checked)
4. Click **Create user**

### Option 3: Using SQL

Run this in your Supabase SQL Editor:

```sql
-- Create the auth user
INSERT INTO auth.users (
  instance_id,
  id,
  aud,
  role,
  email,
  encrypted_password,
  email_confirmed_at,
  recovery_sent_at,
  last_sign_in_at,
  raw_app_meta_data,
  raw_user_meta_data,
  created_at,
  updated_at,
  confirmation_token,
  email_change,
  email_change_token_new,
  recovery_token
) VALUES (
  '00000000-0000-0000-0000-000000000000',
  gen_random_uuid(),
  'authenticated',
  'authenticated',
  'marcosjb78@gmail.com',
  crypt('$Ranma312', gen_salt('bf')),
  NOW(),
  NOW(),
  NOW(),
  '{"provider":"email","providers":["email"]}',
  '{"name":"Admin User"}',
  NOW(),
  NOW(),
  '',
  '',
  '',
  ''
);
```

## Testing the Setup

### 1. Check Database
```bash
node scripts/check-database.js
```

### 2. Test Authentication Flow
```bash
node scripts/test-auth-flow.js
```

### 3. Test in the App
1. Start your app: `npm run dev`
2. Go to the Profile tab
3. Click "Get Started" to go to auth
4. Sign in with:
   - Email: `marcosjb78@gmail.com`
   - Password: `$Ranma312`

## Verifying in Supabase Dashboard

After creating the admin user, check these in your Supabase dashboard:

### Authentication → Users
- You should see the admin user listed
- Email should be `marcosjb78@gmail.com`
- Status should be "Confirmed"

### Table Editor → users
- You should see a user profile record
- The `id` should match the auth user ID
- `email` should be `marcosjb78@gmail.com`
- `name` should be "Admin User"

### Table Editor → favorites
- Initially empty
- Will populate when you add favorites in the app

## Troubleshooting

### User Not Created
- Check that RLS policies are set up correctly
- Verify the trigger function `handle_new_user()` exists
- Check Supabase logs for errors

### Can't Sign In
- Verify email and password are correct
- Check that user is confirmed in Auth → Users
- Ensure environment variables are set correctly

### Profile Not Found
- Check if the user exists in both `auth.users` and `public.users`
- Verify the trigger is working
- Manually create profile if needed

### Favorites Not Working
- Ensure user is signed in
- Check RLS policies on favorites table
- Verify foreign key relationship exists

## Security Notes

- ✅ Row Level Security is enabled on all tables
- ✅ Users can only access their own data
- ✅ API keys are properly configured
- ✅ Password reset uses secure email flow

## Next Steps

1. Add your Supabase credentials to `.env`
2. Create the admin user using one of the methods above
3. Test the authentication flow in your app
4. Start using the favorites functionality

Your Dating Places app is now fully integrated with Supabase! 🚀