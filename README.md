# TicketMind — Advanced AI Ticketing System

An intelligent internal ticketing platform powered by Claude AI. Every ticket is automatically analyzed, classified, and either auto-resolved or routed to the right employee — based on skill match, workload, and availability.

---

## Screenshots

> Add screenshots/GIFs of your running app here for the submission.

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18 + Vite |
| Styling | Pure CSS-in-JS (no external library needed) |
| Backend | Node.js + Express |
| Database | SQLite (better-sqlite3) |
| AI | Claude Sonnet (`claude-sonnet-4-20250514`) via Anthropic API |

---

## Features

### Module 1 — Ticket Intake & AI Analysis
- Every submitted ticket is immediately analyzed by Claude
- Outputs: category, severity, sentiment, confidence score, summary, resolution path, estimated resolution time

### Module 2 — Auto-Resolution Engine
- Simple tickets (password resets, FAQs, HR policies, billing clarifications) are auto-resolved
- AI writes a specific, professional response to the user
- Users can mark auto-responses as Helpful / Not Helpful (feedback loop)

### Module 3 — Intelligent Department Routing
- Tickets requiring human intervention are routed to the correct department
- Routing table matches assignment spec exactly (DB issues → Engineering, Payroll → Finance, etc.)

### Module 4 — Employee Directory & Assignee Suggestion
- Full employee directory with name, email, department, role, skills, availability, open ticket load
- AI picks the best assignee by skill match + load + availability
- Admin can add, edit, and deactivate employees

### Module 5 — Ticket Lifecycle Management
- Status flow: New → Assigned → In Progress → Pending Info → Resolved → Closed
- Internal notes, timeline of every action
- Filter and search by status, severity, department, keywords

### Module 6 — Analytics Dashboard
- Total tickets, open, resolved, auto-resolved, escalated
- Department load bar charts
- Severity distribution
- Top 5 recurring categories this week
- Auto-resolution success rate + helpful rate

---

## Setup Instructions

### Prerequisites
- Node.js 18+
- Anthropic API key (get one at https://console.anthropic.com)

### 1. Clone the repo
```bash
git clone <your-repo-url>
cd ai-ticketing
```

### 2. Backend setup
```bash
cd backend
cp .env.example .env
# Open .env and paste your ANTHROPIC_API_KEY
npm install
npm run dev       # development with auto-restart
# npm start       # production
```

Backend runs at: http://localhost:8000

### 3. Frontend setup
```bash
cd frontend
npm install
npm run dev
```

Frontend runs at: http://localhost:3000

---

## Project Structure

```
ai-ticketing/
├── backend/
│   ├── src/
│   │   ├── server.js          ← Express app entry point
│   │   ├── db.js              ← SQLite setup & seed data
│   │   ├── ai.js              ← Claude API integration
│   │   └── routes/
│   │       ├── tickets.js     ← Ticket CRUD + AI analysis
│   │       ├── employees.js   ← Employee directory
│   │       └── analytics.js   ← Dashboard analytics
│   ├── package.json
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── App.jsx
│   │   └── components/
│   │       ├── Dashboard.jsx
│   │       ├── TicketList.jsx
│   │       ├── TicketDetail.jsx
│   │       ├── NewTicket.jsx
│   │       ├── Employees.jsx
│   │       └── Analytics.jsx
│   ├── index.html
│   └── package.json
└── README.md
```

---

## Known Limitations

1. **No real-time updates** — The UI requires a manual refresh to see new changes (polling could be added with WebSockets).
2. **No email notifications** — Email-style notifications are simulated via the ticket timeline; a real SMTP integration (e.g. SendGrid) would be needed in production.
3. **Single-user** — There's no authentication system. Any agent can update any ticket.
4. **Escalation cron** — Auto-escalation of High/Critical tickets not picked up within 2 hours would need a background scheduler (node-cron).
5. **SQLite** — Fine for development; a production deployment would use PostgreSQL with an ORM like Prisma.

---

## AI Prompt Design Decision

The core AI prompt treats the analysis output as a **typed contract**. Rather than asking Claude to "do whatever makes sense," the prompt specifies an exact JSON schema that the routing logic depends on. This means:

- The backend never parses free-form text — it reads structured fields only
- Edge cases (e.g. ambiguous tickets) default to `"Assign"` rather than `"Auto-resolve"` for safety
- Confidence scores below 0.6 could trigger a human-review flag (future improvement)

The employee list is injected directly into the prompt context so Claude can match skills and pick the right assignee in one API call — no separate routing step needed.

---

## What I'd Improve With More Time

1. Add WebSocket-based real-time updates so agents see new tickets instantly
2. Implement proper JWT authentication with agent roles (Admin, Agent, Viewer)
3. Add node-cron for escalation logic (auto-reassign tickets idle > 2 hours)
4. Fine-tune the prompt with few-shot examples to improve classification accuracy on edge cases
5. Replace SQLite with PostgreSQL + Prisma ORM with proper migrations
