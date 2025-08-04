#!/bin/bash

# Start Backend Server
echo "Starting backend server..."
cd backend
PORT=5001 node server.js &
BACKEND_PID=$!

# Wait a moment for backend to start
sleep 2

# Start Frontend Server
echo "Starting frontend server..."
cd ../frontend
npm run dev &
FRONTEND_PID=$!

echo "Backend running on port 5001 (PID: $BACKEND_PID)"
echo "Frontend will start on port 5173 (PID: $FRONTEND_PID)"
echo ""
echo "Backend API: http://localhost:5001"
echo "Frontend App: http://localhost:3000"
echo ""
echo "Press Ctrl+C to stop both servers"

# Wait for user to stop
wait
