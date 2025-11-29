# Quick Setup Guide

## Step 1: Install Dependencies

```bash
npm run install:all
```

This will install dependencies for the root, frontend, and backend.

## Step 2: Configure OpenAI API Key

1. Get your API key from https://platform.openai.com/api-keys
2. Create `backend/.env` file:
   ```bash
   cd backend
   cp .env.example .env
   ```
3. Edit `backend/.env` and replace `your_openai_api_key_here` with your actual API key

## Step 3: Run the Application

From the root directory:

```bash
npm run dev
```

This starts both frontend (port 3000) and backend (port 5000) concurrently.

## Step 4: Open in Browser

Navigate to: http://localhost:3000

## Troubleshooting

- **Port already in use**: Change ports in `frontend/package.json` (dev script) or `backend/.env` (PORT)
- **OpenAI API errors**: Verify your API key is correct and has credits
- **Module not found**: Run `npm run install:all` again

