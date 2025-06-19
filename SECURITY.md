# 🔐 Security Features

## Overview

Your Shein Order Assistant now includes multiple layers of security to protect access to the application. Your security code is stored safely and **NEVER appears in source code or git repository**.

## 🛡️ Security Implementation

### ✅ Environment Variable Storage (SECURE)

**Your security code is stored securely using:**

**Location**: `backend/.env` (NOT committed to git)
```env
SECURITY_CODE=YOUR_SECRET_CODE
```

**Security Benefits**:
- ✅ Code is **NEVER** visible in source code or git repository
- ✅ Server-side validation only - cannot be bypassed
- ✅ Different codes for each environment (dev/staging/production)
- ✅ Easy to change without code deployment
- ✅ Brute force protection with server-side delays
- ✅ .env file is ignored by git (.gitignore)

**How it works**:
1. Frontend sends code to backend API endpoint
2. Backend validates against environment variable
3. Returns success/failure response
4. Frontend stores session locally for 24 hours

## 🚀 Setup Instructions

### First Time Setup

**Option 1: Automated Setup (Recommended)**
```bash
./setup-security.sh
```
This script will:
- Create your .env file securely
- Prompt for your 4-character security code
- Configure email settings (optional)
- Ensure code is never visible in terminal history

**Option 2: Manual Setup**
```bash
# Copy template
cp backend/.env.example backend/.env

# Edit the file and replace XXXX with your code
# backend/.env:
SECURITY_CODE=YOUR_4_CHAR_CODE
```

### Authentication Flow

1. **Security Page**: Enter your 4-character code
2. **Server Validation**: Code is validated against backend environment variable
3. **Session Creation**: 24-hour session is created upon successful authentication
4. **Access Granted**: Full application access with logout option

## 🔧 Configuration

### Your Security Setup

- **Security Code**: Stored in `backend/.env` (not in git)
- **Session Duration**: 24 hours
- **Validation**: Server-side only
- **API Endpoint**: `POST /api/auth/validate`
- **Brute Force Protection**: 1-second delay between failed attempts

### Changing Your Security Code

**Method 1: Re-run Setup Script**
```bash
./setup-security.sh
```

**Method 2: Edit Environment File**
```bash
# Edit backend/.env
SECURITY_CODE=YOUR_NEW_CODE
```

**Method 3: Production Environment Variable**
```bash
# Set environment variable on your server
export SECURITY_CODE=YOUR_NEW_CODE
```

## 🔒 Security Features

### Multiple Security Layers

- **4-Character Code Protection**: Users must enter correct code to access
- **Server-Side Validation**: Code validation happens on backend only
- **Session Management**: 24-hour sessions with automatic expiration
- **Manual Logout**: Logout button in header
- **Brute Force Protection**: Delays between failed attempts
- **Environment Isolation**: Different codes for different environments
- **Git Security**: .env file is ignored by git

### Advanced Security Options

**Option A: Encrypted Client Storage**
- Uses `frontend/src/utils/crypto.ts` for encrypted localStorage
- Provides obfuscation against casual inspection
- Still client-side, but harder to read

**Option B: Server-Side Sessions**
- Uses `backend/utils/sessionManager.js` for server-side session tokens
- More secure than client-side storage
- Requires backend state management

**Option C: Multiple Environment Codes**
```env
# Different codes for different environments
SECURITY_CODE_DEV=XXXX
SECURITY_CODE_STAGING=YYYY
SECURITY_CODE_PROD=ZZZZ
```

## ⚠️ Security Best Practices

### What We've Implemented

✅ **Server-Side Authentication**: Code validation on backend only
✅ **Environment Variables**: Secure storage outside source code
✅ **Git Ignored**: .env file never committed to repository
✅ **Session Management**: Secure 24-hour sessions
✅ **Brute Force Protection**: Rate limiting on authentication
✅ **No Code Exposure**: Code never visible in frontend source

### For Production Use

1. **HTTPS**: Always use HTTPS in production
2. **Environment Variables**: Use server environment variables
3. **Monitoring**: Monitor failed authentication attempts
4. **Backup**: Keep secure backup of your security code
5. **Regular Updates**: Change code periodically

## 🚨 Important Security Notes

- **Your security code is NEVER stored in source code**
- **The .env file is ignored by git and won't be committed**
- **Code validation happens server-side only**
- **Frontend cannot bypass authentication**
- **Sessions expire automatically after 24 hours**

## 🛠️ Troubleshooting

### Common Issues

1. **"Authentication failed"**
   - Check that backend/.env exists with SECURITY_CODE
   - Verify backend server is running
   - Check browser console for API errors

2. **"Cannot connect to server"**
   - Ensure backend is running on port 3001
   - Check that frontend can reach backend API

3. **"Session expired"**
   - Sessions last 24 hours, re-enter your code
   - Check system clock is correct

### Development vs Production

**Development**: 
- Use setup script for easy configuration
- Code stored in local .env file

**Production**:
- Set SECURITY_CODE as environment variable
- Never commit .env files
- Use HTTPS for all connections
