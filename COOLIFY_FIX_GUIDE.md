# Coolify "Blocked host" Error Fix ✅

## Error Message:
```
Blocked request. This host ("admin.aucwin.ca") is not allowed.
To allow this host, add "admin.aucwin.ca" to `server.allowedHosts` in vite.config.js.
```

## Solution Applied:

### 1. vite.config.mjs Updated ✅
Added `allowedHosts` in both `server` and `preview` sections:
```javascript
server: {
  allowedHosts: ['admin.aucwin.ca', 'localhost', '.aucwin.ca'],
  // ... other settings
},
preview: {
  allowedHosts: ['admin.aucwin.ca', 'localhost', '.aucwin.ca'],
  // ... other settings
}
```

### 2. Coolify mein Deploy Method

Aapko **2 options** hain:

#### Option A: Static Build (Recommended ✅)
Ye fastest aur most efficient hai:

**Build Command:**
```bash
npm install && npm run build
```

**Start Command:**
Leave empty (Coolify will serve static files)

**Publish Directory:**
```
build
```

**Port:** Not needed (static hosting)

#### Option B: Preview Server (Development only)
Agar preview server chalana hi hai:

**Build Command:**
```bash
npm install && npm run build
```

**Start Command:**
```bash
npm run preview -- --host 0.0.0.0
```

**Port:**
```
5181
```

## Recommended: Coolify Settings (Static Build)

### 1. General Tab
- **Build Pack**: Nixpacks (auto-detect)
- **Port**: Leave empty ya `80`

### 2. Environment Variables
```bash
VITE_API_BASE_URL=https://api.aucwin.ca/api/
VITE_CRM_APP_URL=https://app.aucwin.ca
VITE_WORKSPACE_ID=platform
```

### 3. Build Tab
**Install Command:**
```bash
npm install
```

**Build Command:**
```bash
npm run build
```

**Start Command:**
Leave empty (static files)

**Base Directory:**
Leave empty (root)

**Publish Directory:**
```
build
```

### 4. Domains Tab
Add your domain:
```
admin.aucwin.ca
```

### 5. Deploy
1. Save all settings
2. Click **Redeploy** button
3. Check logs for any errors

## Verify Deployment

After deployment, check:

1. **Open Browser:** https://admin.aucwin.ca
2. **Check Console (F12):** No "Blocked host" errors
3. **Network Tab:** API calls going to `https://api.aucwin.ca`
4. **Performance:** Page loads fast (static files)

## Troubleshooting

### Still getting "Blocked host" error?
**Possible causes:**
1. Coolify still using `vite preview` instead of static serving
2. Old build cache

**Solutions:**
1. Clear build cache in Coolify
2. Force rebuild with fresh cache
3. Verify "Start Command" is empty
4. Check "Publish Directory" is set to `build`

### Build failing?
Check:
- Node version (should be v18 or v20)
- Dependencies install successfully
- Environment variables are set
- No syntax errors in code

### Domain not working?
1. Check DNS settings point to Coolify server
2. Verify SSL certificate is active
3. Check domain in Coolify's Domains tab

## Why Static Build is Better?

✅ **Faster:** No Node.js server overhead  
✅ **Lighter:** Less memory usage  
✅ **Safer:** No server-side vulnerabilities  
✅ **Cheaper:** Lower resource usage  
✅ **Scalable:** Can use CDN easily  

Vite preview server sirf **local testing** ke liye hai, production mein static files serve karna best practice hai.

## Package.json Scripts

Make sure ye scripts hain:
```json
{
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "preview": "vite preview"
  }
}
```

## Next Steps

1. ✅ Code GitHub pe push ho gaya
2. ⏳ Coolify mein redeploy karein
3. ⏳ Verify karein ki error fix ho gaya
4. ✅ Enjoy your deployed app! 🚀
