#!/bin/bash

echo "🌟 Setting up Pocket Stargazing..."

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js 18+ first."
    exit 1
fi

# Check Node version
NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 18 ]; then
    echo "❌ Node.js version 18+ required. Current version: $(node -v)"
    exit 1
fi

echo "✅ Node.js $(node -v) detected"

# Install root dependencies
echo "📦 Installing workspace dependencies..."
npm install

# Install frontend dependencies
echo "📦 Installing frontend dependencies..."
cd app/frontend
npm install
cd ../..

# Install backend dependencies  
echo "📦 Installing backend dependencies..."
cd app/backend
npm install
cd ../..

# Copy environment files
echo "⚙️  Setting up environment files..."

if [ ! -f app/frontend/.env.local ]; then
    cp app/frontend/.env.example app/frontend/.env.local
    echo "📝 Created app/frontend/.env.local"
fi

if [ ! -f app/backend/.env ]; then
    cp app/backend/.env.example app/backend/.env
    echo "📝 Created app/backend/.env"
fi

echo ""
echo "🎉 Setup completed successfully!"
echo ""
echo "🚀 To start development:"
echo "   npm run dev"
echo ""
echo "📖 For more information, see README.md"
echo ""
echo "⭐ Ready to explore the cosmos! ✨"