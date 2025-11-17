# 🚨 QUICK FIX: Grade Filtering Not Working

## Problem
All 12 grades are showing on the Students page instead of only the grades the teacher signed up for.

## Root Cause
Your current profile in the database doesn't have the `grades` column populated yet.

**Evidence from logs:**
```
Profile grades: undefined
Teacher grades being used: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]
```

---

## ✅ SOLUTION (Choose One)

### Option 1: Update Your Existing Profile (Recommended)

**Step 1:** Go to Supabase Dashboard → SQL Editor

**Step 2:** Find your email by running:
```sql
SELECT id, email, full_name, grades FROM profiles;
```

**Step 3:** Update your profile with the grades you teach:
```sql
-- Replace 'your-email@example.com' with YOUR actual email
-- Replace [7, 8, 9] with the grades YOU want to teach
UPDATE profiles 
SET grades = ARRAY[7, 8, 9]
WHERE email = 'admin@school.edu';
```

**Step 4:** Verify it worked:
```sql
SELECT email, grades FROM profiles WHERE email = 'admin@school.edu';
```
Should return: `grades: {7,8,9}`

**Step 5:** Refresh your browser → Go to Students page

**Expected Result:**
- Page subtitle: "Showing grades: 7, 8, 9"
- Only Grade 7, 8, 9 cards visible
- Other grades hidden

---

### Option 2: Create a New Account with Grade Selection

**Step 1:** Sign out of current account

**Step 2:** Go to http://localhost:3000/auth/sign-up

**Step 3:** Fill in the form and SELECT the grades you teach

**Step 4:** Submit and login with new account

**Step 5:** Go to Students page - should show only selected grades

---

### Option 3: Update All Existing Profiles (For Testing)

If you have multiple teacher accounts without grades:

```sql
-- Give all existing teachers all grades
UPDATE profiles 
SET grades = ARRAY[1,2,3,4,5,6,7,8,9,10,11,12]
WHERE grades IS NULL OR grades = '{}' OR array_length(grades, 1) IS NULL;
```

---

## 🔍 How to Verify It's Working

### 1. Check Database
```sql
SELECT email, grades FROM profiles WHERE email = 'your-email@example.com';
```
Should show: `grades: {7,8,9}` (or whatever you set)

### 2. Check Server Logs
Look for these lines in your terminal:
```
Profile grades: [7, 8, 9]  ← Should NOT be undefined
Teacher grades being used: [7, 8, 9]  ← Should match your selection
```

### 3. Check Students Page
- Subtitle should say: "Showing grades: 7, 8, 9"
- Only those grade cards should be visible
- Other grades should be hidden

---

## 🎯 For Future Signups

The grade selection feature is now working! When new teachers sign up:

1. They select grades during registration
2. Database trigger automatically saves grades to profile
3. Students page automatically shows only their grades

**No manual SQL needed for new accounts!**

---

## 🐛 Still Not Working?

### Check 1: Database Trigger Exists
```sql
SELECT * FROM pg_trigger WHERE tgname = 'on_auth_user_created';
```
Should return 1 row. If not, run the trigger creation SQL from `database-updates.sql`

### Check 2: Grades Column Exists
```sql
SELECT column_name, data_type 
FROM information_schema.columns 
WHERE table_name = 'profiles' AND column_name = 'grades';
```
Should show: `grades | ARRAY`

### Check 3: Clear Browser Cache
- Hard refresh: Ctrl+Shift+R (Windows) or Cmd+Shift+R (Mac)
- Or clear cache and restart browser

### Check 4: Restart Dev Server
```bash
# Stop server (Ctrl+C)
# Delete .next folder
# Start again
npm run dev
```

---

## 📊 Expected Behavior After Fix

### Before Fix:
```
Students Page
├── Grade 1 (12 students)
├── Grade 2 (15 students)
├── Grade 3 (18 students)
├── Grade 4 (20 students)
├── Grade 5 (14 students)
├── Grade 6 (16 students)
├── Grade 7 (19 students)  ← You teach this
├── Grade 8 (17 students)  ← You teach this
├── Grade 9 (13 students)  ← You teach this
├── Grade 10 (11 students)
├── Grade 11 (9 students)
└── Grade 12 (8 students)

All 12 grades showing ❌
```

### After Fix:
```
Students Page
├── Grade 7 (19 students)  ← Only your grades
├── Grade 8 (17 students)  ← Only your grades
└── Grade 9 (13 students)  ← Only your grades

Only 3 grades showing ✅
```

---

## 🎬 Quick Copy-Paste Fix

**Just run this in Supabase SQL Editor:**

```sql
-- Update YOUR profile (change the email!)
UPDATE profiles 
SET grades = ARRAY[7, 8, 9]  -- Change these numbers
WHERE email = 'admin@school.edu';  -- Change this email

-- Verify
SELECT email, grades FROM profiles WHERE email = 'admin@school.edu';
```

**Then refresh your browser. Done!** ✅

---

## 💡 Pro Tip

Add this to your page to always see what grades are active:

The Students page now shows:
- **"Showing grades: 7, 8, 9"** if grades are set
- **"Showing all grades (no grades assigned to your profile)"** if not set

This makes it easy to debug!

---

**Run the SQL, refresh browser, and you're good to go!** 🚀
