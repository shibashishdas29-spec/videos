#!/usr/bin/env bash
set -euo pipefail

echo "Starting databases..."
docker compose up -d postgres mongo

echo "Install backend deps..."
cd backend
npm install
cp -n .env.example .env || true
cd ..

echo "Install python deps..."
python3 -m venv .venv
source .venv/bin/activate
pip install -r python_service/requirements.txt

echo "Run services in separate terminals:"
echo "1) source .venv/bin/activate && python python_service/analyzer.py"
echo "2) cd backend && npm run dev"
echo "3) python -m http.server 8080 -d frontend"
