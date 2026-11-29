# cakify-frontend

Interactive 3D Cake Customizer & Bakery Marketplace built with React, Vite, and React Three Fiber.

## Environment Variables

Copy `.env.example` to `.env` for local development, or add these in Vercel / Netlify:

| Variable | Required | Description |
| --- | --- | --- |
| `VITE_API_URL` | Yes (production) | Deployed backend URL (e.g. `https://cakify-backend.onrender.com/api`) |
| `VITE_WHATSAPP_NUMBER` | Optional | Default WhatsApp number (international digits only, e.g. `923001234567`) |

## Local Development

```bash
npm install
npm run dev
```

## Production Build

```bash
npm run build
```

## Deployment

- **Vercel**: Import repository -> Framework Preset: `Vite`, Build Command: `npm run build`, Output Directory: `dist`. `vercel.json` is pre-configured for SPA routing.
- **Netlify**: Build Command: `npm run build`, Publish Directory: `dist`. `public/_redirects` is pre-configured for SPA routing.
