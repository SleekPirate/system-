# 🔍 DIAGNOSTIC REPORT

## Issue
Grade filtering not working - all 12 grades showing instead of selected grades.

## Root Cause Found
**The profiles table is EMPTY!**

This means:
1. Either you haven't created any user accounts yet, OR
2. The database trigger isn't creating profiles when users sign up

## 🎯 SOLUTION

### Option 1: If You Have an Existing Account

**Step 1:** Check if you have a user in Supabase
- Go to Supabase Dashboard → Authentication → Users
- Do you see your user account there?

**Step 2:** If YES, manually create the profile:

```sql
-- Get your user ID from auth.users
SELECT id, email FROM auth.users;

-- Create profile manually (replace the ID and email)
INSERT INTO profiles (id, email, full_name, role, grades)
VALUES (
  'YOUR-USER-ID-HERE',  -- Copy from above query
  'admin@school.edu',    -- Your email
  'Admin User',          -- Your name
  'teacher',             -- Role
  ARRAY[7, 8, 9]        -- Grades you teach
);
```

### Option 2: Create a Fresh Account with Grade Selection

**Step 1:** Sign out of current account

**Step 2:** Go to http://localhost:3000/auth/sign-up

**Step 3:** Fill in form:
- Name: Test Teacher
- Email: teacher@test.com
- Password: Test123!
- **SELECT GRADES:** Click on 7, 8, 9

**Step 4:** Submit

**Step 5:** Login and check Students page

---

## 🧪 Complete Diagnostic SQL

Run this in Supabase SQL Editor to see everything:

```sql
-- 1. Check if grades column exists
SELECT column_name, data_type 
FROM information_schema.columns 
WHERE table_name = 'profiles' AND column_name = 'grades';

-- 2. Check all users
SELECT id, email, created_at FROM auth.users;

-- 3. Check all profiles
SELECT id, email, full_name, role, grades FROM profiles;

-- 4. Check if trigger exists
SELECT tgname, tgenabled FROM pg_trigger WHERE tgname = 'on_auth_user_created';

-- 5. Check if function exists
SELECT proname FROM pg_proc WHERE proname = 'handle_new_user';
```

---

## 📋 Expected Results

### If Everything is Set Up Correctly:

**Query 1 (Column check):**
```
column_name | data_type
grades      | ARRAY
```

**Query 2 (Users):**
```
id                                   | email              | created_at
uuid-here                           | admin@school.edu   | 2025-11-17...
```

**Query 3 (Profiles):**
```
id        | email            | full_name  | role    | grades
uuid-here | admin@school.edu | Admin User | teacher | {7,8,9}
```

**Query 4 (Trigger):**
```
tgname                  | tgenabled
on_auth_user_created   | O
```

**Query 5 (Function):**
```
proname
handle_new_user
```

---

## 🔧 Complete Setup Script

If anything is missing, run this complete setup:

```sql
-- ============================================
-- COMPLETE SETUP FOR GRADE FEATURE
-- ============================================

-- 1. Ensure grades column exists
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS grades INTEGER[] DEFAULT '{}';

-- 2. Create the trigger function
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
DECLARE
  user_grades INTEGER[];
BEGIN
  IF NEW.raw_user_meta_data ? 'grades' THEN
    SELECT ARRAY(
      SELECT jsonb_array_elements_text(NEW.raw_user_meta_data->'grades')::INTEGER
    ) INTO user_grades;
  ELSE
    user_grades := ARRAY[]::INTEGER[];
  END IF;

  INSERT INTO public.profiles (id, email, full_name, role, grades)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', 'User'),
    COALESCE(NEW.raw_user_meta_data->>'role', 'teacher'),
    user_grades
  )
  ON CONFLICT (id) DO UPDATE SET
    full_name = EXCLUDED.full_name,
    role = EXCLUDED.role,
    grades = EXCLUDED.grades;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 3. Create the trigger
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- 4. For existing users, create profiles manually
-- First, check what users exist:
SELECT id, email FROM auth.users;

-- Then insert profiles for each user (modify as needed):
INSERT INTO profiles (id, email, full_name, role, grades)
SELECT 
  id,
  email,
  COALESCE(raw_user_meta_data->>'full_name', 'User'),
  'teacher',
  ARRAY[7, 8, 9]  -- Change these grades
FROM auth.users
WHERE id NOT IN (SELECT id FROM profiles)
ON CONFLICT (id) DO NOTHING;

-- 5. Verify
SELECT p.email, p.full_name, p.grades 
FROM profiles p
JOIN auth.users u ON p.id = u.id;
```

---

## ✅ Action Plan

1. **Run the diagnostic SQL** to see what's missing
2. **Run the complete setup script** to fix everything
3. **Create a new test account** with grade selection
4. **Verify it works** on Students page

---

## 🎯 Quick Test

After running the setup:

1. Sign up at: http://localhost:3000/auth/sign-up
2. Select grades 7, 8, 9
3. Login
4. Go to Students page
5. Should see: "Showing grades: 7, 8, 9"
6. Only 3 grade cards visible

---

**The profiles table is empty - that's why it's not working!**
