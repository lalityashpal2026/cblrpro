# cblrexam.com — Setup Instructions (Hindi)

Yeh naya update hai: purani cblrexam.com wali design (Score Simulator, Eligibility
Checker, Syllabus Explorer, 2 Plans) ab isi cblrpro project mein aa gayi hai —
aur ab yeh asli Supabase + Razorpay backend se bhi connected hai (pehle woh sirf
demo/nakli tha).

Code maine seedha GitHub (`lalityashpal2026/cblrpro`) par push kar diya hai,
Vercel khud-ba-khud deploy kar dega. Aapko bas neeche diye 2 kaam karne hain.

---

## STEP 1: Supabase Mein Naya Migration Chalaiye

1. https://supabase.com par apne project mein jaaiye.
2. Left side **SQL Editor** par click kijiye, **New Query**.
3. Is repo ke `supabase/migration_2_plans.sql` file ka poora content copy karke
   paste kijiye, aur **Run** dabaiye.
   (Yeh sirf naye columns/settings add karta hai, purana data nahi mitata.)

Agar aapne pehle kabhi `schema.sql` nahi chalaya hai (yaani website pehli baar
set ho rahi hai), to pehle poora `supabase/schema.sql` chalaiye, phir
`migration_2_plans.sql`.

---

## STEP 2: Razorpay Keys Vercel Mein Check Kijiye

Vercel → apna project (`cblrpro`) → **Settings → Environment Variables** mein
yeh hona chahiye (agar pehle se nahi daale hain to daal dijiye):

| Key | Value |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase Project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase anon key |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase service_role key |
| `RAZORPAY_KEY_ID` | Razorpay Key Id |
| `RAZORPAY_KEY_SECRET` | Razorpay Key Secret |

Purane `NEXT_PUBLIC_TEST_SERIES_PRICE` aur `NEXT_PUBLIC_VALIDITY_DAYS` ab
zaroori nahi hain (price ab seedhe Admin → Settings page se control hoti hai) —
chahein to unhe Vercel se hata sakte hain, par rakhe rahe to bhi koi problem
nahi hogi.

---

## Ab Kya-Kya Naya Hai

- **Homepage** (cblrexam.com) ab purani design jaisi hai: Score Simulator,
  Eligibility Checker, Syllabus Explorer, Mini-Mock Quiz, FAQ — sab wahi, bas
  ab Login/Sign Up aur Subscribe buttons asli kaam karte hain.
- **2 Plans**: F-Card Pro Batch (₹4,999 / 6 months) aur G-Card Fast-Track
  (₹2,499 / 3 months) — Admin → Settings se price/validity badal sakte hain.
- **Admin → Naya Test Banaiye** mein ab ek naya dropdown hai: test kis plan
  walon ko dikhega (Dono / Sirf F-Card / Sirf G-Card).
- **Dashboard** ab sirf wahi tests dikhata hai jo student ke plan se match
  karte hain.

Baaki sab (student login, test lena, result dekhna, admin se test/sawaal
jodna) pehle jaisa hi kaam karta hai.

---

## Agar Kahin Atak Jaayein

Jo bhi error screen par dikhe, uska screenshot lekar yahin bhej dijiye,
main dekh kar batati rahungi ki kahan kya theek karna hai.
