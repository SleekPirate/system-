const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = 'https://ezfymctaxxjoeppodhzp.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImV6ZnltY3RheHhqb2VwcG9kaHpwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjMzNDYwOTcsImV4cCI6MjA3ODkyMjA5N30.SZ128kHbAV4Y3lfLV5_zPE99dnMcGwtRkGeDar80Pjc';

const supabase = createClient(supabaseUrl, supabaseKey);

async function testProfiles() {
  console.log('🔍 Checking profiles in database...\n');
  
  const { data: profiles, error } = await supabase
    .from('profiles')
    .select('id, email, full_name, grades');
  
  if (error) {
    console.error('❌ Error:', error);
    return;
  }
  
  console.log('📊 All Profiles:');
  console.log('================');
  profiles.forEach(profile => {
    console.log(`\nEmail: ${profile.email}`);
    console.log(`Name: ${profile.full_name}`);
    console.log(`Grades: ${JSON.stringify(profile.grades)}`);
    console.log(`Grades length: ${profile.grades ? profile.grades.length : 0}`);
  });
  
  console.log('\n\n🎯 What needs to happen:');
  console.log('========================');
  console.log('Run this SQL in Supabase:');
  console.log('\nUPDATE profiles');
  console.log("SET grades = ARRAY[7, 8, 9]");
  console.log(`WHERE email = '${profiles[0]?.email}';`);
}

testProfiles();
