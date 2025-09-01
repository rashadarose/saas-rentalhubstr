# Backend Troubleshooting Guide

This guide will help you diagnose and fix common issues with the backend server of your Property Rental SaaS platform.

## Quick Start

Run these commands to restart your backend server:

```powershell
# From the project root:
.\restart-backend.ps1

# Or, from the backend directory:
.\restart-backend.ps1
```

## Common Issues and Solutions

### 1. "Port 5000 is already in use"

**Symptoms:**

- Server fails to start with EADDRINUSE error
- Another application is using port 5000

**Solutions:**

a) **Kill the process using port 5000:**

```powershell
# Find the process
netstat -ano | findstr ":5000"

# Kill it (replace 1234 with the actual PID)
taskkill /F /PID 1234
```

b) **Use the restart script:**

```powershell
.\restart-backend.ps1
```

c) **Change the port:**
Edit `.env` file in the backend directory and change PORT value:

```env
PORT=5001
```

Then update your frontend API calls to use this new port.

### 2. "Failed to connect to database"

**Symptoms:**

- Server starts but crashes with database connection errors
- API calls return 500 errors

**Solutions:**

a) **Check database configuration:**

- Ensure your `.env` file has correct database credentials
- For local development, make sure your database server is running

b) **Create a `.env` file** if it doesn't exist:

```env
PORT=5000
DATABASE_URL=sqlite::memory:
JWT_SECRET=development-jwt-secret-key
NODE_ENV=development
```

c) **Run database setup script:**

```bash
npm run setup-db
```

### 3. "API returns 401 Unauthorized"

**Symptoms:**

- Frontend shows login errors
- API calls fail with 401 status code

**Solutions:**

a) **Check authentication:**

- Make sure you're sending the JWT token in Authorization header
- Token may be expired or invalid

b) **Test authentication using the provided script:**

```bash
node test-auth.js
```

### 4. "Error: Cannot find module"

**Symptoms:**

- Server fails to start with module not found error

**Solutions:**

a) **Reinstall dependencies:**

```bash
npm install
```

b) **Clear node_modules and reinstall:**

```bash
rm -rf node_modules
npm install
```

c) **Check TypeScript compilation:**

```bash
npm run build
```

### 5. "Changes to code don't take effect"

**Symptoms:**

- You've changed the code but behavior remains the same

**Solutions:**

a) **Make sure the server is restarting:**

- Check terminal for file change notifications
- Nodemon should automatically restart on changes

b) **Clear the dist directory:**

```bash
node clear-dist.js
npm run build
npm run dev
```

### 6. "CORS errors in frontend"

**Symptoms:**

- Browser console shows CORS errors
- API calls fail with CORS errors

**Solutions:**

a) **Check CORS configuration:**

- Make sure your frontend URL is in the allowed origins list
- For local development, add your frontend port to the list in `src/index.ts`

b) **Verify request headers:**

- Make sure your frontend is sending proper headers

## Diagnostic Tools

We've provided several tools to help diagnose backend issues:

1. **Backend Diagnostic Script:**

   ```bash
   node backend-diagnostic.js
   ```

2. **API Endpoint Tester:**

   ```bash
   node api-test.js
   ```

3. **Test Server (Alternative Port):**

   ```bash
   node test-server.js
   ```

## Additional Resources

- View detailed logs in the `logs` directory
- Check the terminal output for error messages
- Use the PowerShell scripts for quick restarts and diagnostics

## Contact Support

If you're still experiencing issues after trying these solutions, please contact our support team at `support@example.com`.
