# 📚 Liberium — Digital Reading Sanctuary

A distraction-free, full-stack digital reading platform combining multi-source book discovery, Project Gutenberg classics, dual-inference AI assistance, and real-time literary communities.

## ✨ Features

### 📖 Digital Library
- Search 40M+ books via **Google Books API** and **Open Library API**
- View book covers, descriptions, authors, and categories
- Save books to your personal library
- Read previews (Google Books embed)
- Read full text from **Project Gutenberg** for public domain books

### 🤖 AI Reading Assistant
- ChatGPT-like interface for book conversations
- Book summaries, recommendations, and literary analysis
- Conversation history with context awareness
- Supports **Ollama** (local LLM) and **Groq** (free cloud API)
- Quick prompt suggestions to get started

### 👥 Literary Communities
- Create and join reading communities
- Real-time messaging via **Socket.io**
- Message history persisted in MongoDB
- Message grouping by date, read receipts indicator
- Connection status indicator

## 🚀 Quick Start

### 1. Prerequisites

- **Node.js** 18+ 
- **MongoDB** (local or [MongoDB Atlas](https://www.mongodb.com/atlas) free tier)
- **Git**

### 2. Clone & Install

```bash
git clone <your-repo-url>
cd liberium
npm install
```

### 3. Configure Environment

```bash
cp .env.example .env.local
```

Edit `.env.local`:

```env
# Required
MONGODB_URI=mongodb://localhost:27017/digital-reading-platform
JWT_SECRET=your-super-secret-key-at-least-32-characters-long

# Optional but recommended
GROQ_API_KEY=gsk_xxxx   # Get free at https://console.groq.com
GOOGLE_BOOKS_API_KEY=   # Get free at https://console.cloud.google.com
```

### 4. Start MongoDB

**Local:**
```bash
mongod
```

**Or use MongoDB Atlas** (free) — just set `MONGODB_URI` to your connection string.

### 5. Set Up AI (Optional)

**Option A — Groq (Easiest, Free Cloud):**
1. Go to https://console.groq.com/keys
2. Create a free API key
3. Add `GROQ_API_KEY=gsk_...` to `.env.local`

**Option B — Ollama (Local, Private):**
```bash
# Install from https://ollama.com
ollama pull llama3.2
ollama serve
```

### 6. Run the App

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

---

## 🏗️ Project Structure

```
src/
├── app/                    # Next.js App Router pages
│   ├── page.tsx            # Home / Book Search
│   ├── library/page.tsx    # Personal Library Dashboard
│   ├── chat/page.tsx       # AI Chat Assistant
│   ├── community/
│   │   ├── page.tsx        # Community Listing
│   │   └── [id]/page.tsx   # Community Chat Room
│   ├── api/
│   │   ├── auth/           # Login, Register, Me
│   │   ├── books/          # Search, Save/Remove
│   │   ├── ai/chat/        # AI Chat endpoint
│   │   ├── community/      # CRUD + Join/Leave
│   │   └── messages/       # Message history + post
│   └── globals.css         # Global styles & design tokens
├── components/
│   ├── AppShell.tsx        # Sidebar + layout wrapper
│   ├── Sidebar.tsx         # Navigation sidebar
│   ├── BookCard.tsx        # Book display card
│   ├── BookReader.tsx      # Book preview/full-text modal
│   ├── AuthModal.tsx       # Login/Register modal
│   └── Modal.tsx           # Base modal component
├── lib/
│   ├── dbConnect.ts        # MongoDB connection (cached)
│   ├── auth.ts             # JWT sign/verify utilities
│   ├── bookUtils.ts        # API transform utilities
│   ├── apiResponse.ts      # Standardized API responses
│   └── socket.ts           # Socket.io types
├── models/
│   ├── User.ts             # User schema
│   ├── Book.ts             # Book cache schema
│   ├── Community.ts        # Community schema
│   └── Message.ts          # Message schema
└── store/
    └── index.ts            # Zustand stores (auth, books, chat)
server.js                   # Custom Node.js server (Socket.io)
```

## 🔌 API Routes

| Method | Route | Description |
|--------|-------|-------------|
| POST | `/api/auth/register` | Create account |
| POST | `/api/auth/login` | Sign in, get JWT |
| GET | `/api/auth/me` | Get current user |
| GET | `/api/books/search?q=...&source=both` | Search books |
| GET | `/api/books/save` | Get saved books |
| POST | `/api/books/save` | Save a book |
| DELETE | `/api/books/save` | Remove a book |
| POST | `/api/ai/chat` | AI chat request |
| GET | `/api/community` | List communities |
| POST | `/api/community` | Create community |
| POST | `/api/community/[id]/join` | Join community |
| DELETE | `/api/community/[id]/join` | Leave community |
| GET | `/api/messages/[communityId]` | Get messages |
| POST | `/api/messages/[communityId]` | Send message |

## 🚀 Deploy to Vercel

> **Note:** Socket.io requires a persistent server. For Vercel deployment, replace Socket.io with [Pusher](https://pusher.com) (free tier) or [Ably](https://ably.com).

### For Vercel (without real-time):
```bash
npm run build
vercel deploy
```

Set environment variables in Vercel dashboard → Settings → Environment Variables.

### For full real-time support:
Deploy to a VPS (Railway, Render, DigitalOcean) using:
```bash
npm run start  # runs Node.js + Socket.io server
```

## 🧰 Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 16 (App Router) |
| Language | TypeScript |
| Styling | Tailwind CSS v4 + Custom CSS |
| State | Zustand (with persistence) |
| Database | MongoDB + Mongoose |
| Auth | JWT (bcrypt passwords) |
| Realtime | Socket.io |
| AI | Ollama / Groq (LLaMA 3) |
| Book APIs | Google Books + Open Library + Gutenberg |

## 📄 License

MIT
