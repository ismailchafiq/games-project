#!/bin/bash

# Start backend in background
echo "Starting backend server..."
cd backend
npm start &
BACKEND_PID=$!

# Wait for backend to start
sleep 3

# Start frontend
echo "Starting frontend server..."
cd ../frontend/game-Store
npm run dev

# Kill backend when frontend is closed
kill $BACKEND_PID
