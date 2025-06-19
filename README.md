# 🛍️ Shein Order Assistant

A full-stack web application that helps manage Shein orders for clients by scraping cart data, calculating totals in multiple currencies, and sending personalized emails.

## ✨ Features

- **Simple Security**: 4-character code protection for application access
- **Client Management**: Add multiple clients with their information and Shein cart links
- **Smart Scraping**: Automatically extract product data from Shein cart URLs using Playwright
- **Currency Conversion**: Calculate totals in EUR and convert to FCFA using custom exchange rates
- **Email Automation**: Send personalized emails to clients with order summaries
- **Order History**: Track and manage past orders with detailed records
- **Session Management**: Secure 24-hour sessions with automatic logout
- **Responsive Design**: Modern UI built with React, TypeScript, and TailwindCSS

## 🏗️ Tech Stack

### Frontend
- **React 18** with TypeScript
- **Vite** for fast development
- **TailwindCSS** for styling
- **Lucide React** for icons
- **Axios** for API calls

### Backend
- **Node.js** with Express
- **Playwright** for web scraping
- **Nodemailer** for email sending
- **JSON file storage** for order history
- **CORS** enabled for frontend communication

## 📋 Prerequisites

- Node.js 18+ installed
- Gmail account for email sending (with App Password)
- Modern web browser

## 🚀 Quick Start

### 1. Clone and Setup

```bash
# Navigate to project directory
cd cart_assistant

# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

### 2. Configure Email Settings

```bash
# In backend directory, copy environment file
cp .env.example .env
```

Edit `backend/.env` with your email settings:

```env
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-gmail-app-password
EMAIL_FROM=your-email@gmail.com
PORT=3001
NODE_ENV=development
```

**Setting up Gmail App Password:**
1. Go to Google Account settings
2. Enable 2-Factor Authentication
3. Generate an App Password for "Mail"
4. Use this password in the `.env` file

### 3. Install Playwright Browsers

```bash
# In backend directory
npx playwright install
```

### 4. Start the Application

**Terminal 1 - Backend:**
```bash
cd backend
npm run dev
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev
```

The application will be available at:
- Frontend: http://localhost:3000
- Backend API: http://localhost:3001

## 🔐 Security

The application includes a simple security page that requires a 4-character code to access the main application.

### Security Setup Required
- **Setup**: Run `./setup-security.sh` to configure your security code
- **Storage**: Code stored securely in backend environment variables (NOT in source code)
- **Session Duration**: 24 hours
- **Validation**: Server-side authentication only
- **Auto-logout**: Sessions expire automatically

### First Time Access
1. **Setup Security**: Run `./setup-security.sh` to set your 4-character code
2. **Start Servers**: Backend and frontend must be running
3. **Visit Application**: Go to http://localhost:3000
4. **Enter Your Code**: Use the 4-character code you set during setup
5. **Access Granted**: Your session will remain active for 24 hours

### Logout
- Click the logout button (🚪) in the top-right corner to end your session
- Sessions automatically expire after 24 hours

### Customizing the Security Code

**Method 1: Re-run Setup Script (Recommended)**
```bash
./setup-security.sh
```

**Method 2: Manual Edit**
```bash
# Edit backend/.env
SECURITY_CODE=YOUR_NEW_CODE
```

> **Security**: Your code is stored securely in environment variables and validated server-side. The code is NEVER visible in source code or git repository and can be different for each environment.

## 📖 How to Use

### 1. Add Clients
- Click "Ajouter Client" to add a new client
- Fill in: Name, Email, Exchange Rate (FCFA/EUR), and Shein cart links
- You can add multiple cart links per client
- Add as many clients as needed

### 2. Generate Order Summaries
- Click "Générer les Totaux" to scrape all cart data
- The system will extract products and calculate totals
- Results show EUR amounts and FCFA conversions

### 3. Send Emails
- Select which clients to send emails to
- Click "Envoyer les Emails" to send personalized summaries
- Track email delivery status in real-time

### 4. View History
- Switch to "Historique" tab to see past orders
- View detailed information about previous transactions
- Delete old orders if needed

## 🔧 API Endpoints

### Backend Routes

- `GET /api/health` - Health check
- `POST /api/auth/validate` - Validate security code (returns session info)
- `POST /api/generate` - Process client carts and generate summaries
- `POST /api/send` - Send emails to selected clients
- `GET /api/history` - Get order history
- `GET /api/history/:id` - Get specific order details
- `DELETE /api/history/:id` - Delete an order

## 📁 Project Structure

```
cart_assistant/
├── backend/
│   ├── index.js              # Express server
│   ├── routes/               # API routes
│   │   ├── generate.js       # Cart processing
│   │   ├── send.js          # Email sending
│   │   └── history.js       # Order history
│   ├── services/            # Business logic
│   │   ├── scraper.js       # Playwright scraping
│   │   └── emailer.js       # Email service
│   └── data/
│       └── orders.json      # Order storage
│
├── frontend/
│   ├── src/
│   │   ├── components/      # React components
│   │   ├── services/        # API service
│   │   ├── types/          # TypeScript types
│   │   └── App.tsx         # Main app
│   └── public/
│
└── README.md
```

## 🛠️ Development

### Backend Development
```bash
cd backend
npm run dev  # Uses nodemon for auto-restart
```

### Frontend Development
```bash
cd frontend
npm run dev  # Vite dev server with hot reload
```

### Building for Production
```bash
# Frontend
cd frontend
npm run build

# Backend (no build needed, runs directly)
cd backend
npm start
```

## 🔍 Troubleshooting

### Common Issues

1. **Scraping Fails**
   - Check if Shein cart URLs are valid and accessible
   - Ensure Playwright browsers are installed: `npx playwright install`
   - Some cart URLs might require authentication

2. **Email Not Sending**
   - Verify Gmail App Password is correct
   - Check that 2FA is enabled on Gmail account
   - Ensure EMAIL_USER and EMAIL_PASS are set in .env

3. **CORS Errors**
   - Make sure backend is running on port 3001
   - Frontend proxy is configured in vite.config.ts

4. **Port Conflicts**
   - Change ports in .env (backend) and vite.config.ts (frontend)
   - Default: Frontend (3000), Backend (3001)

## 🚀 Deployment

### Backend Deployment (Railway/Render)
1. Push code to GitHub
2. Connect repository to Railway/Render
3. Set environment variables
4. Deploy

### Frontend Deployment (Vercel)
1. Push code to GitHub
2. Connect repository to Vercel
3. Set build command: `npm run build`
4. Set output directory: `dist`
5. Update API_URL environment variable

## 📝 License

This project is for personal use. Feel free to modify and adapt for your needs.

## 🤝 Contributing

This is a personal project, but suggestions and improvements are welcome!

---

**Built with ❤️ for efficient Shein order management**
