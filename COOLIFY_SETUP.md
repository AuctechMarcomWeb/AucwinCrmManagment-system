# Coolify Setup - AucWin CRM Management System

## Problem Fix ho gaya! ✅

`.env` files ab git se remove ho gayi hain. Ab Coolify में manually environment variables set karne honge.

## Coolify में Environment Variables Setup

### Step 1: Coolify Dashboard Open karein
1. Coolify login karein
2. **AucwinCrmManagment-system** project select karein

### Step 2: Environment Variables Add karein
**Environment** tab में jaake ye variables add karein:

```bash
VITE_API_BASE_URL=https://api.aucwin.ca/api/
VITE_CRM_APP_URL=https://app.aucwin.ca
VITE_WORKSPACE_ID=platform
```

### Step 3: Build Settings Check karein

**Build Command:**
```bash
npm install && npm run build
```

**Start Command (if needed):**
```bash
npm run preview
```

**Port:** 
```
4173
```
(Vite preview default port)

### Step 4: Deploy karein

1. **Save** environment variables
2. **Redeploy** application
3. Build logs check karein ki koi error toh nahi

## Verify करें

Deploy hone ke baad browser में check karein:
- CRM app load ho raha hai
- API calls `https://api.aucwin.ca/api/` pe ja rahi hain (Network tab में)
- Console में koi CORS error nahi hai

## Local Development के lिए

```bash
# .env.example copy karein
cp .env.example .env

# Local URLs use karें
# Edit .env:
VITE_API_BASE_URL=http://localhost:3000/api/
VITE_CRM_APP_URL=http://localhost:5173
VITE_WORKSPACE_ID=platform
```

## Troubleshooting

### Issue: Coolify में abhi bhi localhost dikh raha hai
**Solution:**
1. Environment variables ko **double-check** karein
2. **Clear build cache** karein Coolify में
3. **Force redeploy** karein

### Issue: API calls fail ho rahi hain
**Solution:**
1. Backend (api.aucwin.ca) running hai ya nahi check karein
2. CORS settings backend में check karein
3. Network tab में actual API URL verify karein

### Issue: Build fail ho raha hai
**Solution:**
Check करें:
- Node version compatible hai (v18+)
- `package.json` में dependencies sahi hain
- Build command correct hai

## Important Notes

⚠️ **Environment Variables Priority:**
Coolify → `.env.production` → `.env`

✅ **Always use Coolify Dashboard** for production environment variables

✅ **Never commit `.env` files** - they're now in `.gitignore`
