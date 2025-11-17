# 🧪 Teacher Signup with Grade Selection - Testing Guide

## ⚠️ IMPORTANT: Run Database Migration First!

Before testing, you MUST run this SQL in Supabase SQL Editor:

```sql
-- Ensure grades column exists
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS grades INTEGER[] DEFAULT '{}';

-- Update the trigger function
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
DECLARE
  user_grades INTEGER[];
BEGIN
  -- Extract grades array from metadata
  IF NEW.raw_user_meta_data ? 'grades' THEN
    SELECT ARRAY(
      SELECT jsonb_array_elements_text(NEW.raw_user_meta_data->'grades')::INTEGER
    ) INTO user_grades;
  ELSE
    user_grades := ARRAY[]::INTEGER[];
  END IF;

  -- Insert or update profile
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

-- Recreate the trigger
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
```

---

## 🧪 Test Procedure

### Test 1: Sign Up with Multiple Grades

1. **Navigate to:** http://localhost:3000/auth/sign-up

2. **Fill in the form:**
   - Full Name: `Test Teacher`
   - Email: `teacher1@test.com`
   - Password: `Test123!`
   - Repeat Password: `Test123!`

3. **Select Grades:** Click on Grade 7, 8, and 9
   - They should turn colorful with checkmarks
   - Counter should show "Selected: 3 grades"

4. **Submit:** Click "Create account"

5. **Verify in Supabase:**
   ```sql
   SELECT id, email, full_name, role, grades 
   FROM profiles 
   WHERE email = 'teacher1@test.com';
   ```
   
   **Expected Result:**
   ```
   grades: {7,8,9}
   role: teacher
   ```

6. **Login and Check Students Page:**
   - Login with the new account
   - Go to Students page
   - Should see ONLY Grade 7, 8, 9 cards
   - Should NOT see other grades

---

### Test 2: Sign Up with Single Grade

1. **Navigate to:** http://localhost:3000/auth/sign-up

2. **Fill in the form:**
   - Full Name: `Single Grade Teacher`
   - Email: `teacher2@test.com`
   - Password: `Test123!`
   - Repeat Password: `Test123!`

3. **Select Grade:** Click ONLY on Grade 10

4. **Submit:** Click "Create account"

5. **Verify in Supabase:**
   ```sql
   SELECT grades FROM profiles WHERE email = 'teacher2@test.com';
   ```
   
   **Expected:** `{10}`

---

### Test 3: Try to Submit Without Selecting Grades

1. **Navigate to:** http://localhost:3000/auth/sign-up

2. **Fill in the form** but DON'T select any grades

3. **Submit:** Click "Create account"

4. **Expected Result:**
   - Error message: "Please select at least one grade you teach"
   - Form should NOT submit
   - Red error text under grade selector

---

### Test 4: Select All Grades

1. **Navigate to:** http://localhost:3000/auth/sign-up

2. **Fill in the form:**
   - Email: `teacher3@test.com`
   - Password: `Test123!`

3. **Select ALL 12 grades** (click each one)

4. **Submit**

5. **Verify:**
   ```sql
   SELECT grades FROM profiles WHERE email = 'teacher3@test.com';
   ```
   
   **Expected:** `{1,2,3,4,5,6,7,8,9,10,11,12}`

---

### Test 5: Clear All Button

1. **Navigate to:** http://localhost:3000/auth/sign-up

2. **Select several grades** (e.g., 5, 6, 7)

3. **Click "Clear all"** button

4. **Expected:**
   - All grades deselected
   - Counter disappears
   - Error message appears

---

## 🔍 Debugging Checklist

### If grades are not saving:

1. **Check trigger exists:**
   ```sql
   SELECT * FROM pg_trigger WHERE tgname = 'on_auth_user_created';
   ```

2. **Check function exists:**
   ```sql
   SELECT proname FROM pg_proc WHERE proname = 'handle_new_user';
   ```

3. **Check profiles table structure:**
   ```sql
   SELECT column_name, data_type 
   FROM information_schema.columns 
   WHERE table_name = 'profiles';
   ```
   Should include: `grades | ARRAY`

4. **Check user metadata after signup:**
   ```sql
   SELECT raw_user_meta_data 
   FROM auth.users 
   WHERE email = 'your-test-email@test.com';
   ```
   Should include: `{"grades": [7,8,9], "role": "teacher", "full_name": "..."}`

5. **Check browser console** for JavaScript errors

6. **Check Supabase logs** in dashboard

---

## ✅ Success Criteria

- [ ] Grade selector appears on signup page
- [ ] Can select multiple grades
- [ ] Selected grades show visual feedback (color + checkmark)
- [ ] Cannot submit without selecting at least 1 grade
- [ ] Grades are saved to profiles table as INTEGER array
- [ ] After login, Students page shows only selected grade cards
- [ ] Clicking grade card filters students correctly
- [ ] "Clear all" button works
- [ ] Counter shows correct number of selected grades

---

## 🐛 Common Issues & Solutions

### Issue: "Error updating profile: {}"
**Cause:** Old code trying to manually update profile
**Solution:** Already fixed - trigger handles it automatically

### Issue: Grades showing as empty array
**Cause:** Trigger not extracting metadata correctly
**Solution:** Run the updated trigger function SQL

### Issue: All grades showing instead of selected
**Cause:** Profile grades is empty, so default fallback kicks in
**Solution:** Verify trigger is working and grades are being saved

### Issue: Grade selector not visible
**Cause:** Component import error or CSS issue
**Solution:** 
- Check browser console
- Verify component file exists
- Clear cache and restart server

---

## 📊 Expected Data Flow

```
User fills form + selects grades [7,8,9]
    ↓
Submit button clicked
    ↓
Supabase Auth signUp() called with metadata:
{
  full_name: "Test Teacher",
  grades: [7,8,9],
  role: "teacher"
}
    ↓
User created in auth.users table
    ↓
Trigger fires: on_auth_user_created
    ↓
Function executes: handle_new_user()
    ↓
Extracts grades from metadata
    ↓
Inserts into profiles table:
{
  id: "uuid",
  email: "teacher1@test.com",
  full_name: "Test Teacher",
  role: "teacher",
  grades: {7,8,9}  ← PostgreSQL INTEGER array
}
    ↓
User redirected to success page
    ↓
User logs in
    ↓
Students page loads
    ↓
Fetches profile.grades = {7,8,9}
    ↓
Shows ONLY Grade 7, 8, 9 cards
```

---

## 🎯 Next Steps After Testing

Once testing is successful:

1. **Update existing teachers:**
   ```sql
   -- Give existing teachers all grades
   UPDATE profiles 
   SET grades = ARRAY[1,2,3,4,5,6,7,8,9,10,11,12]
   WHERE grades IS NULL OR grades = '{}';
   ```

2. **Add profile edit page** (future enhancement)
   - Allow teachers to update their grades
   - Add/remove grades from profile settings

3. **Add grade-based permissions** (future enhancement)
   - Restrict access to students not in teacher's grades
   - Filter subjects by grade

4. **Add analytics per grade** (future enhancement)
   - Show performance metrics per grade
   - Compare grades

---

**Ready to test!** 🚀

Run the database migration, then follow the test procedures above.
