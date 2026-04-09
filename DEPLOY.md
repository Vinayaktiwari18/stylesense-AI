# StyleSense v4 — Deploy Guide

## File Structure
```
stylesense/
├── server.js          ← Express backend (Gemini + SerpAPI)
├── package.json
├── .env               ← Create from .env.example
├── .env.example
├── DEPLOY.md
└── public/
    ├── index.html     ← Technical Minimalist UI
    ├── style.css      ← Design system styles
    └── app.js         ← Frontend logic
```

## Run Locally (VS Code)
```bash
cd stylesense
npm install
cp .env.example .env
# Add your API keys to .env
npm run dev
# → http://localhost:3000
```

## Push to GitHub
```bash
git init
git add .
git commit -m "StyleSense v4 - Technical Minimalist UI"
git remote add origin https://github.com/YOUR_USERNAME/stylesense.git
git push -u origin main
```

## Deploy to Render
1. render.com → New → Web Service
2. Connect your GitHub repo
3. Build command: `npm install`
4. Start command: `npm start`
5. Add Environment Variables: GEMINI_API_KEY, SERPAPI_KEY
6. Deploy → auto-deploys on every git push

## API Keys
- Gemini (free): https://aistudio.google.com/apikey
- SerpAPI (free tier): https://serpapi.com/manage-api-key
- Without keys: runs in mock mode with full demo data
