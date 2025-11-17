const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = 'https://ezfymctaxxjoeppodhzp.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImV6ZnltY3RheHhqb2VwcG9kaHpwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjMzNDYwOTcsImV4cCI6MjA3ODkyMjA5N30.SZ128kHbAV4Y3lfLV5_zPE99dnMcGwtRkGeDar80Pjc';

const supabase = createClient(supabaseUrl, supabaseKey);

async function testAuth() {
  console.log('Testing Supabase connection...\n');
  
  // Test 1: Check if we can connect
  const { data: tables, error: tablesError } = await supabase
    .from('profiles')
    .select('*')
    .limit(1);
  
  if (tablesError) {
    console.log('❌ Connection test failed:', tablesError.message);
  } else {
    console.log('✅ Connection successful!');
  }
  
  // Test 2: Try to sign up a new user
  console.log('\nTrying to create a test user...');
  const { data: signUpData, error: signUpError } = await supabase.auth.signUp({
    email: 'test@example.com',
    password: 'Test123456!',
    options: {
      data: {
        full_name: 'Test User'
      }
    }
  });
  
  if (signUpError) {
    console.log('❌ Sign up failed:', signUpError.message);
  } else {
    console.log('✅ Sign up successful!');
    console.log('User ID:', signUpData.user?.id);
    console.log('Email confirmed:', signUpData.user?.email_confirmed_at ? 'Yes' : 'No');
  }
  
  // Test 3: Try to sign in with admin credentials
  console.log('\nTrying to sign in with admin@school.edu...');
  const { data: signInData, error: signInError } = await supabase.auth.signInWithPassword({
    email: 'admin@school.edu',
    password: 'Admin123!'
  });
  
  if (signInError) {
    console.log('❌ Sign in failed:', signInError.message);
  } else {
    console.log('✅ Sign in successful!');
    console.log('User ID:', signInData.user?.id);
  }
}

testAuth();
