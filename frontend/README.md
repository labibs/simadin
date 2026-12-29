# SIMADIN Frontend

Frontend SIMADIN menggunakan Next.js App Router, TypeScript, dan Tailwind CSS. API Laravel berjalan terpisah di folder `../backend`.

```bash
cp .env.example .env.local
npm run dev
```

Buka `http://localhost:3000`. `NEXT_PUBLIC_API_BASE_URL` menunjuk ke Laravel API. PWA memakai manifest Next.js dan service worker dasar; data akademik tidak disimpan ke cache offline.
