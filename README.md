# ParallelMe – AI-Powered Decision Intelligence Platform

**Your Decisions. Multiple Futures.**

ParallelMe is an AI-powered decision-support web application designed to help individuals make informed decisions about their career, education, personal life, and other important choices.

The platform analyzes user decisions, generates multiple possible future scenarios, compares their potential outcomes, and provides an AI-powered assistant to help users understand different opportunities, risks, and trade-offs.

🌐 **Live Application:** https://parallelme-two.vercel.app

---

## Key Features

- **AI-Powered Decision Analysis:** Analyzes user decisions and provides initial insights along with relevant clarification questions.
- **Future Scenario Generation:** Generates multiple possible scenarios with explanations, assumptions, advantages, disadvantages, and challenges.
- **Scenario Management:** Allows users to review, edit, accept, reject, and regenerate scenarios.
- **Scenario Comparison:** Compares different decision paths using interactive charts and visual representations.
- **AI Decision Assistant:** Provides contextual answers to follow-up questions based on the user's decision and generated scenarios.
- **Decision Dashboard:** Provides a centralized workspace to manage decisions and explore scenarios.
- **Decision History:** Allows users to revisit previously created decisions.
- **Progress Tracking:** Helps users monitor their decision-making journey.
- **Authentication & Data Persistence:** Supports Supabase authentication and PostgreSQL storage, with browser localStorage fallback when Supabase is not configured.
- **Responsive Interface:** Provides a user-friendly interface across different screen sizes.

---

## Technology Stack

| Category | Technologies |
|---|---|
| Frontend | React 19, Vite 6 |
| Routing | React Router 7 |
| Styling | Tailwind CSS v4 |
| Backend | Node.js, Express 5 |
| AI Integration | Google Gemini API, @google/genai |
| Database | Supabase PostgreSQL |
| Authentication | Supabase Auth |
| Data Visualization | Recharts |
| Icons | Lucide React |
| Deployment | Vercel |
| Version Control | Git, GitHub |

---

## Application Workflow

1. **User Registration & Login:** Users create an account or sign in to access the platform.
2. **Decision Creation:** Users submit a decision along with relevant details, constraints, and goals.
3. **AI Analysis:** Gemini analyzes the decision and generates clarification questions.
4. **Scenario Generation:** The AI generates multiple possible future scenarios.
5. **Scenario Evaluation:** Users explore the advantages, disadvantages, assumptions, and challenges of each scenario.
6. **Scenario Comparison:** Users compare alternative outcomes through interactive visualizations.
7. **AI Assistance:** Users ask additional questions to gain a better understanding of their options.

---

## Project Structure

```text
ParallelMe/
│
├── api/
│   └── ai/
│       ├── analyze.js
│       ├── assistant.js
│       ├── scenarios.js
│       ├── status.js
│       └── scenarios/
│           └── regenerate.js
│
├── server/
│   ├── geminiService.js
│   ├── geminiService.test.mjs
│   ├── index.js
│   └── vercelHandler.js
│
├── scripts/
│   └── dev.js
│
├── src/
│   ├── components/
│   ├── layouts/
│   ├── lib/
│   ├── pages/
│   ├── routes/
│   └── services/
│
├── supabase/
│   └── schema.sql
│
├── vercel.json
├── vite.config.js
└── package.json
```

---

## AI Integration

ParallelMe integrates Google's Gemini API through the official `@google/genai` SDK and its Interactions API.

The AI backend supports:

- Decision analysis and clarification.
- Structured future scenario generation.
- Scenario regeneration.
- Context-aware follow-up conversations.
- Configured model fallback handling.

All Gemini API requests are handled through the backend to keep the API key out of the frontend.

---

## Database & Storage

ParallelMe supports Supabase for authentication and persistent data storage.

**Supabase integration includes:**
- User authentication.
- PostgreSQL database.
- Decision and scenario storage.
- Row Level Security (RLS) policies.

The application also supports browser localStorage as a fallback when Supabase configuration is unavailable.

---

## API Endpoints

The application uses backend API endpoints for AI-related operations.

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/ai/status` | Checks AI service configuration |
| POST | `/api/ai/analyze` | Analyzes user decisions |
| POST | `/api/ai/scenarios` | Generates future scenarios |
| POST | `/api/ai/scenarios/regenerate` | Regenerates rejected scenarios |
| POST | `/api/ai/assistant` | Handles AI follow-up questions |

---

## Getting Started

### Prerequisites

- Node.js
- npm
- Google Gemini API key
- Supabase account (optional)

### 1. Clone the Repository

```bash
git clone https://github.com/sravya-28/ParallelMe.git
```

### 2. Navigate to the Project Directory

```bash
cd ParallelMe
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Configure Environment Variables

Create a `.env` file in the project root.

```env
GEMINI_API_KEY=your_gemini_api_key
PORT=3001

VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

**Note:** Supabase configuration is optional if using browser localStorage fallback.

Keep your Gemini API key private. Never commit your `.env` file to GitHub.

For Supabase database setup, execute the SQL script available at:

`supabase/schema.sql`

### 5. Run the Application

Start the frontend and backend together:

```bash
npm run dev
```

Alternatively, run them separately:

```bash
npm run dev:server
```

```bash
npm run dev:client
```

### 6. Build for Production

```bash
npm run build
```

To preview the production build:

```bash
npm run preview
```

### 7. Run Backend Tests

```bash
node --test server/geminiService.test.mjs
```

---

## Deployment

The application is deployed using Vercel.

**Live Application:** https://parallelme-two.vercel.app

The Vercel deployment uses the project configuration defined in `vercel.json`.

Configure the required environment variables in Vercel before deploying the application.

---

## Future Enhancements

- Enhanced decision analytics and personalized recommendations.
- Additional scenario comparison metrics.
- Improved decision progress tracking.
- More AI-powered insights and explanations.
- Enhanced user experience and accessibility.

---

## Author

**Sravya Vemuri**

Computer Science and Engineering (AI & ML)

- GitHub: https://github.com/sravya-28
- LinkedIn: https://www.linkedin.com/in/vemurisravya

---

*ParallelMe – Explore possibilities. Compare futures. Make informed decisions.*
