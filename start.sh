#!/bin/bash

# Shein Order Assistant - Quick Start Script
echo "🛍️  Starting Shein Order Assistant..."

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js 18+ first."
    exit 1
fi

# Check if dependencies are installed
if [ ! -d "backend/node_modules" ]; then
    echo "📦 Installing backend dependencies..."
    cd backend && npm install && cd ..
fi

if [ ! -d "frontend/node_modules" ]; then
    echo "📦 Installing frontend dependencies..."
    cd frontend && npm install && cd ..
fi

# Check if Playwright browsers are installed
if [ ! -d "$HOME/Library/Caches/ms-playwright" ]; then
    echo "🎭 Installing Playwright browsers..."
    cd backend && npx playwright install && cd ..
fi

# Check if .env file exists
if [ ! -f "backend/.env" ]; then
    echo "⚙️  Creating environment file..."
    cp backend/.env.example backend/.env
    echo "📝 Please edit backend/.env with your email settings before using the email feature."
fi

echo "🚀 Starting servers..."

# Start backend in background
cd backend
npm run dev &
BACKEND_PID=$!
cd ..

# Wait a moment for backend to start
sleep 3

# Start frontend in background
cd frontend
npm run dev &
FRONTEND_PID=$!
cd ..

echo ""
echo "✅ Shein Order Assistant is now running!"
echo ""
echo "🌐 Frontend: http://localhost:3000"
echo "🔧 Backend:  http://localhost:3001"
echo "💊 Health:   http://localhost:3001/api/health"
echo ""
echo "📧 To enable email functionality:"
echo "   1. Edit backend/.env with your Gmail credentials"
echo "   2. Use Gmail App Password (not regular password)"
echo ""
echo "Press Ctrl+C to stop both servers"

# Function to cleanup on exit
cleanup() {
    echo ""
    echo "🛑 Stopping servers..."
    kill $BACKEND_PID 2>/dev/null
    kill $FRONTEND_PID 2>/dev/null
    echo "✅ Servers stopped"
    exit 0
}

# Set trap to cleanup on script exit
trap cleanup SIGINT SIGTERM

# Wait for user to stop
wait
