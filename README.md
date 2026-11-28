# Nurnagar Blood Bank — Frontend (Angular 21 SSR)

Mobile-first Bangla/English Angular 21 SSR web application for **Nurnagar Blood Bank (নুরনগর ব্লাড ব্যাংক)**.

## Local Development
```bash
npm install
npm run start:dev   # Runs ng serve with proxy.conf.json (http://localhost:4200)
```

## Render Deployment Settings (Free / Starter)
- **Build Command:** `npm install && npm run build`
- **Start Command:** `npm start` *(runs `node dist/frontend/server/server.mjs`)*
- **Health Check Path:** `/`

## Required Render Environment Variables
```env
NODE_ENV=production
API_PROXY_ORIGIN=https://blood-backend-o3mh.onrender.com
NG_ALLOWED_HOSTS=*.onrender.com,localhost,127.0.0.1
```

## Testing & Production Build
```bash
npx ng test --watch=false
npm run build
npx playwright test
```
