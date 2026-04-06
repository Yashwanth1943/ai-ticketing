#!/bin/bash
# TicketMind — Quick Start

if [ ! -f backend/.env ]; then
  echo "⚠️  backend/.env not found. Creating from example..."
  cp backend/.env.example backend/.env
  echo "👉 Edit backend/.env and set your ANTHROPIC_API_KEY, then run this script again."
  exit 1
fi

echo "📦 Installing backend dependencies..."
cd backend && npm install --silent && cd ..

echo "📦 Installing frontend dependencies..."
cd frontend && npm install --silent && cd ..

echo "🚀 Starting backend..."
cd backend && npm run dev &
BACKEND_PID=$!
cd ..

echo "🎨 Starting frontend..."
cd frontend && npm run dev &
FRONTEND_PID=$!

echo ""
echo "✅ TicketMind is running!"
echo "   Frontend → http://localhost:3000"
echo "   Backend  → http://localhost:8000"
echo "   Health   → http://localhost:8000/health"
echo ""
echo "Press Ctrl+C to stop."
trap "kill $BACKEND_PID $FRONTEND_PID" INT
wait
