# GrowEasy AI-Powered CSV Importer

An intelligent CSV import system that uses AI to map any CSV format (Facebook exports, Google Ads, Excel sheets, real estate CRMs, etc.) into standardized GrowEasy CRM lead records.

## Features

- **Drag & Drop Upload** — Upload CSV files via drag-and-drop or file picker
- **CSV Preview** — Parse and preview data locally before AI processing (no API calls until confirm)
- **AI Field Mapping** — OpenAI-powered intelligent column mapping for any CSV structure
- **Batch Processing** — Processes records in configurable batches with retry on failure
- **Rule-based Fallback** — Falls back to heuristic mapping if AI batch fails
- **Results Dashboard** — Shows imported, skipped, and total counts with detailed tables
- **Dark Mode** — Toggle between light and dark themes
- **Responsive Design** — Works on desktop and mobile
- **Docker Support** — Full containerized deployment

## Tech Stack

| Layer    | Technology                    |
| -------- | ----------------------------- |
| Frontend | Next.js 15, React 19, Tailwind CSS |
| Backend  | Node.js, Express, TypeScript  |
| AI       | OpenAI GPT-4o-mini            |
| CSV      | PapaParse                     |

## Project Structure

```
├── client/                 # Next.js frontend
│   ├── src/
│   │   ├── app/           # App router pages
│   │   ├── components/  # UI components
│   │   ├── lib/         # API client & utilities
│   │   └── types/       # TypeScript types
├── server/                 # Express backend
│   ├── src/
│   │   ├── config/      # Environment config
│   │   ├── middleware/   # Error handling
│   │   ├── routes/      # API routes
│   │   ├── services/    # CSV parser, AI extractor
│   │   └── types/       # CRM types
├── samples/               # Sample CSV files for testing
└── docker-compose.yml
```

## Prerequisites

- Node.js 20+
- npm
- OpenAI API key

## Quick Start

### 1. Clone the repository

```bash
git clone <your-repo-url>
cd groweasy-csv-importer
```

### 2. Install dependencies

```bash
npm run install:all
```

### 3. Configure environment

**Server** (`server/.env`):

```env
PORT=4000
OPENAI_API_KEY=sk-your-openai-api-key
OPENAI_MODEL=gpt-4o-mini
BATCH_SIZE=15
MAX_RETRIES=3
CORS_ORIGIN=http://localhost:3000
```

**Client** (`client/.env.local`):

```env
NEXT_PUBLIC_API_URL=http://localhost:4000
```

### 4. Run development servers

```bash
npm run dev
```

- Frontend: http://localhost:3000
- Backend API: http://localhost:4000

## API Endpoints

| Method | Endpoint              | Description                          |
| ------ | --------------------- | ------------------------------------ |
| GET    | `/api/health`         | Health check & AI config status      |
| POST   | `/api/import/upload`  | Upload CSV file, returns parsed data |
| POST   | `/api/import/process` | Process rows with AI extraction      |
| POST   | `/api/import/process-file` | Upload + process in one step    |

### Process Request Body

```json
{
  "headers": ["name", "email", "phone"],
  "rows": [
    { "name": "John Doe", "email": "john@example.com", "phone": "9876543210" }
  ]
}
```

### Process Response

```json
{
  "success": true,
  "imported": [...],
  "skipped": [...],
  "totalImported": 10,
  "totalSkipped": 2,
  "totalProcessed": 12
}
```

## CRM Fields Extracted

| Field                        | Description              |
| ---------------------------- | ------------------------ |
| created_at                   | Lead creation date       |
| name                         | Lead name                |
| email                        | Primary email            |
| country_code                 | Country code (+91, etc.) |
| mobile_without_country_code  | Mobile number            |
| company                      | Company name             |
| city, state, country         | Location                 |
| lead_owner                   | Lead owner               |
| crm_status                   | Lead status              |
| crm_note                     | Notes/remarks            |
| data_source                  | Lead source              |
| possession_time              | Property possession time |
| description                  | Additional description   |

## Testing with Sample CSVs

Sample files are in the `samples/` directory:

- `facebook_leads_export.csv` — Facebook lead ad export format
- `google_ads_export.csv` — Google Ads lead form export
- `real_estate_crm_export.csv` — Real estate CRM export

## Running Tests

```bash
cd server && npm test
```

## Docker Deployment

```bash
# Set your OpenAI API key
export OPENAI_API_KEY=sk-your-key

# Build and run
docker-compose up --build
```

## Deployment

### Frontend (Vercel)

1. Connect your GitHub repo to Vercel
2. Set root directory to `client`
3. Add environment variable: `NEXT_PUBLIC_API_URL=<your-backend-url>`

### Backend (Railway / Render)

1. Deploy `server/` directory
2. Set environment variables from `server/.env.example`
3. Update `CORS_ORIGIN` to your frontend URL

## User Flow

1. **Upload** — Drag & drop or browse for a CSV file
2. **Preview** — Review parsed data in a scrollable table (no AI yet)
3. **Confirm** — Click "Confirm Import" to trigger AI extraction
4. **Results** — View imported records, skipped records, and totals

## Position Applied For

Software Developer Intern

## Author

Built for GrowEasy assignment submission.

## License

MIT
"# Resume_Analyzer" 
