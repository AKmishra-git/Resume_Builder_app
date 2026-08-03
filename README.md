# 📄 Resume Builder

An AI-powered resume builder that helps you write ATS-friendly resumes tailored to your target role, experience level, and skill set — then scores how well your resume will actually perform against an Applicant Tracking System before you send it out.

Built as a single full-stack Next.js application: the same app serves both the frontend and the backend API.

---

## ✨ Features

- 🔐 **Authentication** — secure signup/login with hashed passwords and httpOnly JWT cookies
- 🧭 **7-step guided editor** — Personal Info → Education → Skills → Projects → Experience → Achievements → Summary
- 🤖 **AI-assisted content, powered by Gemini**
  - Generate categorized skills (Frontend, Backend, Databases, Tools & Platforms, Cloud & DevOps, Core Concepts) tailored to your role and experience level
  - Generate project and work-experience descriptions as clean, ATS-friendly bullet points
  - Generate a professional summary, pre-filled with your own skills
  - "Improve with AI" on any written content to sharpen wording and keyword coverage
- 📊 **ATS Analysis** — get a real score (0–100), a section-by-section breakdown, and concrete strengths / weaknesses / suggestions
- 👀 **Live preview** — see your resume rendered exactly as it will look, as an actual document
- ⬇️ **One-click PDF export** — download a polished, print-ready PDF
- 🗂️ **Manage multiple resumes** — create, edit, preview, and delete as many versions as you need
- 🌗 **Dark / light mode**
- 📱 **Responsive** — usable end-to-end on mobile

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| Framework | [Next.js](https://nextjs.org/) (App Router) |
| Language | TypeScript |
| Styling | Tailwind CSS v4 |
| Database | MongoDB with Mongoose |
| Auth | JWT + httpOnly cookies, bcrypt password hashing |
| AI | Google Gemini API |
| State management | Zustand |
| Forms & validation | React Hook Form + Zod |
| PDF export | modern-screenshot + jsPDF |
| Notifications | Sonner |
| Icons | Lucide |

---

## 🚀 Getting Started

### Prerequisites
- Node.js 18+
- A MongoDB connection string (local or [MongoDB Atlas](https://www.mongodb.com/atlas))
- A [Gemini API key](https://aistudio.google.com/apikey)

### 1. Clone the repository
```bash
git clone https://github.com/AKmishra-git/Resume_Builder_app
cd resume-builder
```

### 2. Install dependencies
```bash
npm install
```

### 3. Set up environment variables
Create a `.env.local` file in the project root:

```env
MONGO_URI=your-mongodb-connection-string
JWT_SECRET=your-jwt-secret
GEMINI_API_KEY=your-gemini-api-key
```

> ⚠️ Never commit `.env.local` — it's already listed in `.gitignore`.

### 4. Run the development server
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 📁 Project Structure

```
src/
├── app/
│   ├── api/                  # Backend API routes
│   │   ├── ai/                # AI generation endpoints (Gemini)
│   │   ├── auth/               # Register, login, logout, session
│   │   ├── resume/              # CRUD for resumes
│   │   └── user/                # Profile updates
│   ├── auth/                  # Login & register pages
│   ├── dashboard/               # User dashboard
│   ├── my-resumes/              # Resume library
│   ├── profile/                 # Account settings
│   └── resume/[resumeId]/       # Editor, preview, ATS analysis
├── components/                # Shared UI components
│   ├── ui/                      # Base UI primitives (Button, Input, Card...)
│   └── resume-editor/           # Editor steps, step indicator, resume document
├── lib/                       # Database, auth, AI client, utilities
├── models/                    # Mongoose schemas
├── store/                     # Zustand editor state
└── types/                     # Shared TypeScript types
```

---

## 🧭 App Flow

```
Register / Login
      │
      ▼
  Dashboard ──► My Resumes ──► Profile
      │
      ▼
 Create Resume
      │
      ▼
┌─────────────────────────────────────────────────────────────┐
│  Personal Info → Education → Skills → Projects → Experience  │
│               → Achievements → Summary                       │
└─────────────────────────────────────────────────────────────┘
      │
      ▼
   Preview ──► Download PDF
      │
      ▼
  ATS Analysis
```

---

## 🔑 Environment Variables Reference

| Variable | Description |
|---|---|
| `MONGO_URI` | MongoDB connection string |
| `JWT_SECRET` | Secret used to sign/verify auth tokens |
| `GEMINI_API_KEY` | API key for Google Gemini content generation |

---

## 📝 License

This project is open source and available for personal and educational use.

---

<p align="center">Built with Next.js, TypeScript, and a genuine dislike of resumes that don't pass ATS screening.</p>