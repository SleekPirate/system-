-- FIX FOR EXISTING PROFILES WITHOUT GRADES
-- Run this in Supabase SQL Editor if you already have an account

-- Option 1: Update YOUR specific profile with grades you teach
-- Replace 'your-email@example.com' with your actual email
UPDATE profiles 
SET grades = ARRAY[7, 8, 9]  -- Change these to the grades you teach
WHERE email = 'admin@school.edu';  -- Change this to your email

-- Option 2: Update ALL existing profiles to have all grades
UPDATE profiles 
SET grades = ARRAY[1,2,3,4,5,6,7,8,9,10,11,12]
WHERE grades IS NULL OR grades = '{}' OR array_length(grades, 1) IS NULL;

-- Option 3: Check what grades are currently set
SELECT id, email, full_name, grades 
FROM profiles 
ORDER BY created_at DESC;

-- After running one of the above, refresh your browser and the Students page
-- should show only the grades you specified
