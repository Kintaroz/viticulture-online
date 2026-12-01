# 🍷 วิถีแห่งไวน์ — Viticulture Essential Edition Online

บอร์ดเกมวิถีแห่งไวน์ (Viticulture Essential Edition) เล่นออนไลน์กับเพื่อน 1–6 คน (รองรับบอท, เดสก์ท็อป และมือถือแนวนอน) พร้อมการ์ดมาตรฐานครบชุด 232 ใบ

## รันบนเครื่อง (Local Node.js + SSE)

```bash
npm start
```

จากนั้นเปิด `http://localhost:3000` (รันชุดทดสอบด้วย `npm test`)

## โฮสต์ออนไลน์ฟรีบน Vercel + Upstash Redis

โปรเจกต์รองรับ Vercel Serverless Functions (`/api/[...path].js`) คู่กับไฟล์หน้าเว็บใน `public/` โดยอัตโนมัติ:

1. กด **Add New Project** บน [Vercel](https://vercel.com) แล้ว Import Repository นี้จาก GitHub (ค่าเริ่มต้นใช้ `outputDirectory: "public"` จาก `vercel.json` ได้เลย)
2. หลัง Deploy เสร็จ ให้เปิดโปรเจกต์ใน Vercel Dashboard → แท็บ **Storage** → **Create Database** → เลือก **Upstash for Redis** (แพ็กเกจฟรี) แล้วเชื่อมต่อเข้ากับโปรเจกต์เพื่อให้ห้องเล่นและการเดินเกมซิงก์ข้ามทุกเครื่องได้
3. กด **Deployments → Redeploy** หนึ่งครั้งเพื่อให้ Environment Variables (`UPSTASH_REDIS_REST_URL` / `UPSTASH_REDIS_REST_TOKEN` หรือ `KV_REST_API_URL` / `KV_REST_API_TOKEN`) ถูกโหลดใช้งานจริง

## เปิดใช้งาน Google Sign-In (สำหรับเซฟและเข้าเล่นข้ามเครื่อง)

ระบบมี **Auto-Reconnect + Local/Guest Save** ทำงานทันทีโดยไม่ต้องตั้งค่าเพิ่มเติม และหากต้องการ **ล็อกอินด้วยบัญชี Google** สามารถตั้ง Environment Variables ดังนี้:

1. สร้าง OAuth Client ID แบบ Web Application ใน Google Cloud Console → **Credentials** (ใส่ Authorized JavaScript origins เป็น URL เว็บของคุณ เช่น `http://localhost:3000` และ `https://your-app.vercel.app`)
2. เพิ่มค่าในไฟล์ `.env` (บนเครื่อง) หรือ Vercel **Settings → Environment Variables**:
   - `GOOGLE_CLIENT_ID=<your-oauth-client-id.apps.googleusercontent.com>`
   - `AUTH_SECRET=<random-long-secret-string>`
3. รีสตาร์ตเซิร์ฟเวอร์หรือ Redeploy บน Vercel ปุ่มเข้าสู่ระบบด้วย Google จะปรากฏในหน้า Lobby อัตโนมัติ
