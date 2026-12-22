# cblrexam.com — Setup Instructions (Hindi)

Yeh poori website Aspire Academy ke CBLR test series ke liye banayi gayi hai.
Neeche diye gaye steps ek-ek karke follow kijiye. Har step mein jo command diya hai,
use Command Prompt mein copy-paste karke Enter dabaiye.

---

## STEP 1: Zip Ko Apni Repository Mein Daaliye

1. Is zip file ko download kariye.
2. Apne laptop mein wahi folder kholiye jahan aapne pehle `cblrexam` GitHub repository
   banayi thi (jahan Gemini ne Node.js install kiya tha).
3. Us folder ke andar ka saara content (agar kuch pehle se hai) hata dijiye — sirf
   `.git` folder ko mat chhediye, wo waisa hi rehne dijiye.
4. Is zip ko extract karke, uske andar ki saari files aur folders us repository
   wale folder mein paste kar dijiye.

---

## STEP 2: Supabase Account Banaiye (Database Ke Liye)

1. https://supabase.com par jaaiye, "Start your project" dabaiye, GitHub se sign up
   kar lijiye.
2. "New Project" banaiye. Naam kuch bhi rakh sakte hain, jaise `cblrexam`.
   Database password yaad rakhne wali jagah likh lijiye.
3. Project ban jaane ke baad, left side mein **SQL Editor** par click kijiye.
4. Is zip ke andar `supabase/schema.sql` file kholiye, uska poora content copy kijiye.
5. SQL Editor mein paste karke **Run** dabaiye. Isse saari tables (profiles, tests,
   questions, payments waghera) ban jayengi.
6. Left side mein **Project Settings -> API** par jaaiye. Yahan se 3 cheezein
   copy karni hain:
   - **Project URL** (jaise `https://xxxxx.supabase.co`)
   - **anon public key**
   - **service_role key** (isse kisi ke saath share mat kijiye)

---

## STEP 3: Khud Ko Admin Banaiye

1. Pehle apni website par (jab live ho jaaye) ek normal account bana lijiye
   signup se (ya Supabase Dashboard -> Authentication -> Users mein bhi bana sakte hain).
2. Supabase Dashboard mein **SQL Editor** kholiye aur yeh query chalaiye
   (apni email yahan daaliye):

```sql
update public.profiles set is_admin = true
where id = (select id from auth.users where email = 'aapka-email@example.com');
```

3. Ab jab aap us email se login karenge, aapko `/admin` par admin panel dikhega
   (seedha website address ke aage `/admin` laga dijiye, jaise cblrexam.com/admin).

---

## STEP 4: Razorpay Account Banaiye (Payment Ke Liye)

1. https://razorpay.com par account banaiye aur KYC (business details) complete
   kijiye — isme 1-2 din lag sakte hain approval ke liye.
2. Jab tak KYC complete ho raha hai, aap **Test Mode** mein kaam kar sakte hain.
3. Dashboard mein **Settings -> API Keys** par jaaiye, "Generate Key" dabaiye.
4. **Key Id** aur **Key Secret** copy kar lijiye.

---

## STEP 5: Vercel Mein Environment Variables Daaliye

Yeh woh jagah hai jahan humne pehle domain connect kiya tha.

1. https://vercel.com par apne project (`cblrexam`) mein jaaiye.
2. **Settings -> Environment Variables** par click kijiye.
3. Neeche di gayi sabhi values ek-ek karke "Key" aur "Value" mein daaliye, aur
   har ek ke baad "Save" dabaiye:

| Key | Value |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Step 2 wala Project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Step 2 wala anon key |
| `SUPABASE_SERVICE_ROLE_KEY` | Step 2 wala service_role key |
| `RAZORPAY_KEY_ID` | Step 4 wali Key Id |
| `RAZORPAY_KEY_SECRET` | Step 4 wali Key Secret |
| `NEXT_PUBLIC_TEST_SERIES_PRICE` | `1000` |
| `NEXT_PUBLIC_VALIDITY_DAYS` | `365` |

---

## STEP 6: Code Ko GitHub Par Bhejiye (Git Push)

Apne laptop mein us folder mein jaaiye (jahan repository hai) aur Command Prompt
kholkar yeh commands ek-ek karke chalaiye:

```
git add .
git commit -m "Website ready - student login, test series, payment, admin panel"
git push
```

Push hote hi Vercel apne aap naya version banakar cblrexam.com par daal dega.
2-3 minute mein website live ho jayegi.

---

## STEP 7: Pehla Test Banaiye

1. `cblrexam.com/admin` par jaaiye (admin account se login karke).
2. "Naya Test Banaiye" dabaiye, naam aur duration dijiye.
3. Jo page khulega, usmein diye gaye format mein apne sawaal paste kariye aur
   "Preview Dekhiye" phir "Sabhi Sawaal Jodiye" dabaiye.
4. Admin home page par jaakar us test ko **Draft se Live** kar dijiye (status
   wale button par click karke).
5. Ab woh test sabhi students ko dikhega (jinka plan active hai).

---

## Agar Kahin Atak Jaayein

Jo bhi error screen par dikhe, uska screenshot lekar yahin bhej dijiye,
main dekh kar batati rahungi ki kahan kya theek karna hai.
