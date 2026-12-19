
# ProcureIQ
### AI-Powered Procurement Contract Intelligence & Vendor Analysis Platform

> Transforming complex procurement contracts into intelligent, transparent and data-driven vendor decisions.

---

## 1. About the Project

ProcureIQ is an AI-powered procurement intelligence platform designed to simplify the process of analysing vendor contracts, extracting important contractual information and comparing suppliers.

Businesses often receive multiple lengthy procurement contracts from different vendors. Manually reviewing these documents to identify pricing differences, payment conditions, delivery timelines, warranty provisions, penalties and hidden risks can be time-consuming and error-prone.

ProcureIQ addresses this challenge by combining Artificial Intelligence, Natural Language Processing and structured data analysis to convert unstructured procurement documents into meaningful, comparable insights.

Users can upload multiple vendor contracts in PDF format, automatically extract important clauses, compare vendor terms through an interactive dashboard and interact with an AI-powered Procurement Assistant to ask questions about their contracts.

---

## 2. Problem Statement

**IND07 – Natural Language Procurement Contract Extraction and Vendor Analysis**

Procurement teams frequently deal with lengthy and complex vendor agreements. Important information such as pricing changes, payment obligations, delivery commitments, penalties and replacement conditions is often buried within pages of contractual language.

### Challenges

- Time-consuming manual review of multiple vendor agreements.
- Difficulty identifying differences between contractual terms.
- Possibility of overlooking important clauses or hidden costs.
- Lack of a standardized vendor comparison process.
- Difficulty identifying risky or unfavourable contractual conditions.
- Limited transparency when justifying vendor selection decisions.

### Our Objective

To automate procurement contract analysis and provide a transparent, intelligent and evidence-based vendor comparison platform.

---

## 3. Our Solution

ProcureIQ provides a centralized platform where procurement teams can upload, analyse and compare multiple vendor contracts.

Users can:

1. Upload multiple vendor procurement contracts.
2. Extract relevant contractual information using AI.
3. Organize extracted information into structured data.
4. Compare vendors across important procurement parameters.
5. Identify risks and missing clauses.
6. View original contract excerpts and page references.
7. Ask natural-language questions through an AI Procurement Assistant.
8. Generate insights to support procurement decisions.

---

## 4. Key Features

### 4.1 Multi-Vendor Contract Upload

- Upload multiple vendor contracts in PDF format.
- Process multiple documents within one procurement analysis.
- Associate documents with their respective vendors.
- Extract text while retaining document references.

### 4.2 AI-Powered Contract Extraction

Uses Google Gemini to understand contractual language and extract important procurement information.

| Parameter | Information Extracted |
|---|---|
| Vendor Name | Name of the supplier |
| Total Price | Overall contract cost |
| Payment Terms | Payment schedule and advance percentage |
| Delivery Timeline | Expected delivery period |
| Warranty | Warranty duration and conditions |
| Penalty Clauses | Penalties for delays or non-compliance |
| Replacement Policy | Replacement and defective-product conditions |
| Termination Terms | Conditions for ending the agreement |
| Additional Charges | Taxes, shipping and other costs |

### 4.3 Intelligent Vendor Comparison

Automatically compares extracted vendor information through a structured comparison engine.

Comparison parameters include:

- Total procurement cost.
- Delivery timelines.
- Warranty coverage.
- Advance payment requirements.
- Penalty conditions.
- Replacement policies.
- Additional contractual obligations.

### 4.4 Risk Identification

Highlights potentially unfavourable or incomplete contractual conditions.

Examples:

- High advance payment requirements.
- Long delivery commitments.
- Missing replacement policies.
- Unclear penalty conditions.
- Additional charges not included in the quoted price.
- Unfavourable termination conditions.

### 4.5 AI Procurement Assistant

An interactive natural-language assistant that allows users to ask questions about uploaded vendor contracts.

Example questions:

- Which vendor offers the lowest price?
- Which vendor has the fastest delivery?
- Compare Vendor A and Vendor B.
- Which vendor requires the lowest advance payment?
- Identify risky clauses in all uploaded contracts.
- Which contracts do not specify a replacement policy?
- What happens if a vendor delays delivery?
- Summarize the important terms of each contract.
- Which vendor offers the longest warranty?
- Which vendor is preferable if delivery speed is my priority?

The assistant aims to provide answers using information extracted from uploaded documents, with supporting excerpts and page references wherever available.

### 4.6 Evidence-Based Insights

- Display relevant contract excerpts.
- Show document and page references.
- Distinguish extracted information from missing information.
- Highlight uncertain or ambiguous clauses.
- Avoid presenting unsupported AI-generated conclusions as verified facts.

### 4.7 Vendor Scoring System

A configurable weighted scoring mechanism evaluates vendors across different procurement parameters.

Illustrative evaluation weights:

| Parameter | Weight |
|---|---:|
| Price | 30% |
| Delivery Timeline | 20% |
| Warranty | 20% |
| Payment Terms | 15% |
| Penalty Conditions | 15% |
| **Total** | **100%** |

Each parameter is normalized to a score between 0 and 100.

**Weighted Vendor Score:**

Final Score = Σ (Parameter Score × Parameter Weight)

The scoring system supports configurable business priorities rather than assuming that the cheapest vendor is automatically the best vendor.

Missing information is treated as unavailable and is not automatically interpreted as zero. Penalty conditions are evaluated in context, including who pays, what triggers the penalty and how it is calculated.

### 4.8 Comparison Reports

Planned reporting capabilities include:

- Vendor-wise comparison summary.
- Extracted contractual information.
- Risk and missing-clause highlights.
- Weighted vendor scores.
- Supporting contract references.
- Decision-support insights.

### 4.9 Total Cost of Ownership (TCO) & Hidden Costs

Planned cost analysis goes beyond quoted base prices to account for taxes, shipping, and additional contractual charges surfaced from vendor agreements.

### 4.10 What-If Procurement Decision Simulator *(Signature Feature)*

An interactive decision-support simulator allowing procurement teams to adjust business priorities and scoring weights to evaluate how vendor rankings respond under different scenarios.

---

## 5. How ProcureIQ Works

```text
        USER UPLOADS CONTRACTS
                  |
                  v
        MULTIPLE PDF DOCUMENTS
                  |
                  v
          PDF TEXT EXTRACTION
                  |
                  v
        AI-POWERED EXTRACTION
           (Google Gemini)
                  |
                  v
         STRUCTURED JSON DATA
                  |
                  v
       DATA VALIDATION AND
           NORMALIZATION
                  |
                  v
        VENDOR COMPARISON ENGINE
             (JavaScript)
                  |
           +------+------+
           |             |
           v             v
       RISK ANALYSIS  VENDOR SCORING
           |             |
           +------+------+
                  |
                  v
        COMPARISON DASHBOARD
                  |
           +------+------+
           |             |
           v             v
      AI PROCUREMENT   REPORT
        ASSISTANT    GENERATION
```

### Workflow Explanation

1. **Document Upload:** Users upload procurement contracts from multiple vendors.
2. **Text Extraction:** The backend extracts readable text from PDF documents while retaining relevant page information.
3. **AI Processing:** Google Gemini analyses the extracted text and identifies relevant contractual clauses.
4. **Structured Data Generation:** Extracted information is converted into standardized JSON.
5. **Validation and Normalization:** The system validates extracted values, handles missing information and normalizes comparable values.
6. **Vendor Analysis:** A JavaScript-based comparison engine evaluates vendors using predefined parameters and configurable weights.
7. **Dashboard and AI Assistant:** Users explore vendor comparisons and ask natural-language questions about uploaded contracts.

---

## 6. AI and Intelligence Layer

ProcureIQ uses AI for understanding complex contractual language while keeping numerical comparison and scoring transparent.

### Google Gemini API

Gemini is intended to handle:

- Natural-language contract understanding.
- Clause identification and extraction.
- Structured JSON generation.
- Contract summarization.
- Risk explanation.
- Natural-language question answering.

### Deterministic Comparison Engine

JavaScript handles:

- Numerical comparisons.
- Data normalization.
- Weighted vendor scoring.
- Ranking calculations.
- Missing-value handling.
- Comparison summaries.

This separation reduces the risk of relying on AI for numerical decisions that can be calculated consistently using code.

### Natural Language Question Answering

The planned AI Procurement Assistant follows a Retrieval-Augmented Generation (RAG)-inspired workflow:

1. User asks a question.
2. The system identifies relevant information from uploaded contracts.
3. Relevant contract passages are supplied to Gemini.
4. Gemini generates an answer grounded in the available evidence.
5. The response includes supporting excerpts and document references where possible.

---

## 7. Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React.js |
| Build Tool | Vite |
| Styling | Tailwind CSS |
| Backend | Node.js |
| Backend Framework | Express.js |
| AI Integration | Google Gemini API |
| Database | MongoDB Atlas |
| ODM | Mongoose |
| PDF Processing | PDF Text Extraction Library |
| Data Visualization | Recharts |
| Icons | Lucide React |
| API Communication | Axios |
| Version Control | Git and GitHub |
| Frontend Deployment | Vercel |
| Backend Deployment | Render |

*Deployment services are planned.*

---

## 8. System Architecture

ProcureIQ follows a modular client-server architecture.

### Frontend Layer

The React application provides:

- Document upload interface.
- Procurement analysis workspace.
- Vendor comparison dashboard.
- Risk analysis interface.
- AI Procurement Assistant.
- Report viewing interface.

### Backend Layer

The Node.js and Express.js backend handles:

- API requests.
- PDF upload and processing.
- Gemini API integration.
- Contract extraction.
- Data validation.
- Vendor comparison.
- Database operations.
- AI assistant requests.

### AI Layer

Google Gemini is used for extracting and interpreting information from procurement contracts and generating evidence-grounded responses.

### Database Layer

MongoDB Atlas is intended to store:

- Procurement analyses.
- Vendor details.
- Uploaded document metadata.
- Extracted contract information.
- Comparison results.
- Chat history and report metadata, where required.

---

## 9. Proposed Project Structure

```text
ProcureIQ/
│
├── client/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── layouts/
│   │   ├── services/
│   │   ├── hooks/
│   │   ├── context/
│   │   ├── utils/
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── index.html
│   └── package.json
│
├── server/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── services/
│   ├── utils/
│   ├── uploads/
│   ├── server.js
│   └── package.json
│
├── sample-contracts/
│
├── docs/
│
├── .gitignore
├── README.md
└── package.json
```

*This is the proposed structure. Folders and modules will be added as development progresses.*

---

## 10. API Endpoints

### Implemented Endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/` | API metadata and available endpoints |
| GET | `/api/health` | Service health check and MongoDB/Gemini configuration status |
| GET | `/api/contracts` | List saved contracts (newest first) with pagination and extraction summaries |
| GET | `/api/contracts/:id` | Retrieve one saved contract with full extraction and document metadata |
| POST | `/api/contracts/analyze` | Upload a PDF contract (`multipart/form-data`), extract text, run Gemini extraction, and save to MongoDB |
| POST | `/api/vendors/compare` | Run deterministic multi-vendor comparison, normalization, ranking, and explanations across saved contracts |
| POST | `/api/contracts/:id/analyze-risks` | Run evidence-verified Gemini contract risk detection and save results |
| GET | `/api/contracts/:id/risks` | Retrieve saved risk analysis and document gaps for a contract |
| POST | `/api/contracts/:id/analyze-tco` | Extract real cost items and calculate 1/3/5-year TCO projections |
| GET | `/api/contracts/:id/tco` | Retrieve saved TCO analysis (`?years=1\|3\|5`) |
| POST | `/api/vendors/recommend` | Generate deterministic vendor recommendations and negotiation opportunities |
| GET | `/api/vendors/recommendations` | Compute recommendations across the latest saved contracts (up to 20) |
| GET | `/api/vendors/tco-comparison` | Compare complete matching-currency TCO across vendors (`?years=1\|3\|5`) |
| POST | `/api/assistant/chat` | Evidence-grounded AI Procurement Assistant using MongoDB retrieval |
| GET | `/api/dashboard/intelligence` | Unified real MongoDB dashboard metrics, risks, TCO, rankings, and gaps |

#### `POST /api/contracts/analyze`

Accepts a single text-based procurement contract PDF via `multipart/form-data`.

- **Form-data field name:** `file` (Type: `File`)
- **Accepted format:** `.pdf` (`application/pdf`), validated by extension, MIME type, and `%PDF-` header bytes
- **Size limit:** `15 MB` by default (configurable via `MAX_UPLOAD_SIZE_MB`)
- **Page / text limits:** Up to `100` pages and `120,000` characters sent to Gemini (longer documents are flagged with `textTruncated: true`)
- **Temp file handling:** Uploaded files are written to `server/uploads/` with a unique UUID filename and deleted automatically after processing finishes

**Example Response (`200 OK`, illustrative schema — values depend on the uploaded PDF):**

```json
{
  "success": true,
  "message": "Contract analyzed successfully.",
  "contractId": "67647f1c2e8a4b001234abcd",
  "document": {
    "originalName": "vendor-contract.pdf",
    "mimeType": "application/pdf",
    "sizeBytes": 245120,
    "pageCount": 8,
    "pagesExtracted": 8,
    "characterCount": 14820,
    "textTruncated": false,
    "maxPagesLimit": 100
  },
  "ai": {
    "provider": "Google Gemini",
    "model": "gemini-3.5-flash-lite",
    "analyzedAt": "2026-12-19T15:30:00.000Z"
  },
  "extraction": {
    "vendorName": { "value": null, "quote": null, "page": null, "confidence": null },
    "contractTitle": { "value": null, "quote": null, "page": null, "confidence": null },
    "totalContractValue": { "value": null, "quote": null, "page": null, "confidence": null },
    "currency": { "value": null, "quote": null, "page": null, "confidence": null },
    "productOrServiceDescription": { "value": null, "quote": null, "page": null, "confidence": null },
    "unitPrice": { "value": null, "quote": null, "page": null, "confidence": null },
    "quantity": { "value": null, "quote": null, "page": null, "confidence": null },
    "deliveryTimeline": { "value": null, "quote": null, "page": null, "confidence": null },
    "warrantyPeriod": { "value": null, "quote": null, "page": null, "confidence": null },
    "paymentTerms": { "value": null, "quote": null, "page": null, "confidence": null },
    "maintenanceSupportTerms": { "value": null, "quote": null, "page": null, "confidence": null },
    "cancellationTerms": { "value": null, "quote": null, "page": null, "confidence": null },
    "penalties": { "value": null, "quote": null, "page": null, "confidence": null },
    "performanceSecurity": { "value": null, "quote": null, "page": null, "confidence": null },
    "contractDuration": { "value": null, "quote": null, "page": null, "confidence": null },
    "importantRisks": []
  }
}
```

**Common Error Status Codes:**

| Status | Code | Meaning |
|---|---|---|
| `400` | `MISSING_FILE`, `INVALID_FILE_EXTENSION`, `INVALID_MIME_TYPE`, `INVALID_PDF`, `EMPTY_PDF`, `CORRUPTED_PDF` | Invalid or unreadable upload |
| `413` | `FILE_TOO_LARGE` | PDF exceeds `MAX_UPLOAD_SIZE_MB` |
| `422` | `SCANNED_PDF_OCR_REQUIRED`, `ENCRYPTED_PDF` | No extractable text (OCR not implemented) or password-protected PDF |
| `429` | `GEMINI_RATE_LIMITED` | Gemini API quota/rate limit exceeded |
| `502` | `GEMINI_AUTH_ERROR`, `GEMINI_INVALID_JSON`, `GEMINI_REQUEST_FAILED` | Gemini API authentication or response error |
| `503` | `GEMINI_NOT_CONFIGURED`, `PDF_PARSER_NOT_INSTALLED` | Missing `GEMINI_API_KEY` or `pdf-parse` dependency |

#### Testing with Postman

1. Start the backend server (`cd server` → `npm install` → `npm run dev`).
2. Verify health status:
   - Method: `GET`
   - URL: `http://localhost:5000/api/health`
   - Confirm `"success": true` and `"integrations.gemini": "configured"`.
3. Analyze a procurement contract PDF:
   - Method: `POST`
   - URL: `http://localhost:5000/api/contracts/analyze`
   - Open **Body** → select **form-data**.
   - Add key `file`, switch its type dropdown from **Text** to **File**, and select a real text-based `.pdf` contract.
   - Click **Send**.
4. Negative checks:
   - Send with no file → expect `400 MISSING_FILE`.
   - Send a `.txt` or renamed non-PDF file → expect `400 INVALID_FILE_EXTENSION` / `INVALID_PDF`.
   - Send a scanned/image-only PDF → expect `422 SCANNED_PDF_OCR_REQUIRED`.

#### `GET /api/contracts`

Returns saved contracts from MongoDB sorted newest first (`analyzedAt` descending, then `createdAt` descending).

- **Query parameters (optional):**
  - `page` — positive integer (default: `1`)
  - `limit` — integer from `1` to `50` (default: `10`)

**Example Response (`200 OK`):**

```json
{
  "success": true,
  "message": "Contracts retrieved successfully.",
  "contracts": [
    {
      "contractId": "67647f1c2e8a4b001234abcd",
      "originalName": "vendor-contract.pdf",
      "pageCount": 8,
      "aiModel": "gemini-3.5-flash-lite",
      "analyzedAt": "2026-12-19T15:30:00.000Z",
      "summary": {
        "vendorName": null,
        "contractTitle": null,
        "totalContractValue": null,
        "currency": null,
        "deliveryTimeline": null,
        "warrantyPeriod": null,
        "riskCount": 0
      }
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 1,
    "totalPages": 1,
    "hasNextPage": false,
    "hasPrevPage": false
  }
}
```

#### `GET /api/contracts/:id`

Retrieves one saved contract by MongoDB `ObjectId`, including document metadata, AI metadata, the complete saved `extraction` object, and timestamps.

- Returns `400 INVALID_CONTRACT_ID` if `:id` is not a valid MongoDB `ObjectId`.
- Returns `404 CONTRACT_NOT_FOUND` if no matching contract exists.
- Returns `503 DB_NOT_CONNECTED` if MongoDB is not connected.

#### `POST /api/vendors/compare`

Deterministically compares 2 to 20 saved MongoDB contracts using pure JavaScript normalization and scoring (separate from Gemini).

**Request Body:**

```json
{
  "contractIds": ["<contractId1>", "<contractId2>"],
  "weights": {
    "price": 35,
    "warranty": 20,
    "delivery": 20,
    "quality": 15,
    "paymentTerms": 10,
    "maintenance": 0,
    "flexibility": 0
  },
  "qualityRatings": {
    "<contractId1>": 85
  }
}
```

*(Both `weights` and `qualityRatings` are optional. Defaults: `price: 35`, `warranty: 20`, `delivery: 20`, `quality: 15`, `paymentTerms: 10`. Weights must sum to `100`.)*

**Normalization & Scoring Rules:**
- **Price (`lower is better`):** Requires matching normalized currencies across all priced vendors. Incompatible currencies disable price scoring and trigger an explicit warning. Score = `(minPrice / vendorPrice) × 100`.
- **Delivery (`shorter is better`):** Normalized to days (ranges use conservative upper bound). Score = `(minDays / vendorDays) × 100`.
- **Warranty (`longer is better`):** Normalized to months (ranges use conservative lower bound). Score = `(vendorMonths / maxMonths) × 100`.
- **Quality:** Never assigned without evidence or user-provided ratings (`0–100`).
- **Missing criteria:** Excluded per vendor and remaining applicable weights renormalized to `100%`. Incomplete vendors display coverage percentage and excluded criteria.
- **Ties:** Equal scores share competition ranking (`#1`, `#1`, `#3`).

**Running All Automated Tests & Production Build:**

```powershell
# Run all Phase 2, Phase 3, and Phase 4 backend tests (no API keys required)
node --test server/tests/*.test.js

# Build optimized code-split frontend bundle
npm run build --prefix client
```

### Phase 4 Methodologies Summary

- **Risk Detection (`riskService.js`):** 12 procurement risk categories (`Critical / High / Medium / Low`), `documentGaps` separated from proven risky clauses, quote & page verification against stored PDF `sourcePages`, deduplication, and `manualReviewRequired` flagging.
- **TCO Intelligence (`tcoService.js`):** Extracts explicit cost items across 14 categories; computes `1 / 3 / 5`-year projections; prevents `base_price` and `includedInBase` double-counting; never assumes missing costs are `0`; blocks mixed-currency totals and never ranks incomplete TCO subtotals.
- **Recommendations (`recommendationService.js`):** Built directly on deterministic Phase 2 scoring (`compareContractDocuments`); Gemini never overrides numeric rankings. Returns `bestOverall`, `lowestCost`, `bestWarranty`, `fastestDelivery`, `lowestRisk`, `bestValue`, tradeoffs, and evidence-tagged negotiation opportunities.
- **AI Procurement Assistant (`assistantService.js`):** Retrieval-based implementation over MongoDB `sourcePages` + structured fields + deterministic comparison results. Strips unverified `contractId` citations and defends against PDF prompt injection using `systemInstruction` + XML-escaped `<UNTRUSTED_CONTRACT_DATA>` boundaries.
- **Security Hardening:** `x-powered-by` disabled, security response headers (`nosniff`, `DENY`, `no-referrer`), `1 MB` JSON/urlencoded body limits, centralized error handler masking internal `500` errors in production, `CastError`/`ValidationError`/`SyntaxError` handling, `select: false` on `sourcePages`, UUID temp uploads cleaned up after processing, and `.env` excluded from Git.

### Current Limitations (MVP)

- **No OCR support:** Scanned or image-only PDFs return `422 SCANNED_PDF_OCR_REQUIRED`.
- **No currency conversion rates:** Different currencies (e.g., INR vs. USD) are flagged and excluded from direct price/TCO totals.
- **No authentication / rate limiting:** Endpoints remain open for the hackathon MVP; add auth and rate limiting before public production deployment.
- **No PDF/CSV file export:** `/reports` provides a live searchable directory linking to interactive MongoDB-backed views.
- **Retrieval-based Assistant (not vector RAG):** Uses keyword passage retrieval over MongoDB `sourcePages` and structured extraction rather than embeddings/vector search.
- **Assistant chat history:** Kept in React session state (resets on reload).
- **Legacy contracts:** Contracts analyzed before `sourcePages` persistence validate evidence against stored extraction quotes and mark unverified claims for manual review.
- **Temporary PDF cleanup:** Uploaded PDF binaries are deleted after analysis; compact extracted page text is stored with `select: false` strictly for server-side evidence verification and assistant retrieval.

### Proposed Future Endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/analyses` | Create procurement analysis |
| POST | `/api/analyses/:id/contracts` | Upload vendor contracts |
| POST | `/api/analyses/:id/extract` | Extract contract information |
| GET | `/api/analyses/:id` | Retrieve analysis details |
| GET | `/api/analyses/:id/comparison` | Get vendor comparison |
| POST | `/api/analyses/:id/chat` | Ask the AI Procurement Assistant |
| GET | `/api/analyses/:id/report` | Retrieve or generate comparison report |

*Proposed endpoints represent the planned API design and may evolve during implementation.*

---

## 11. Example Use Case

Consider a company planning to purchase **500 laptops**.

The procurement department receives contracts from three vendors.

Each contract contains different pricing, delivery conditions, warranty terms, payment requirements and penalties.

Instead of manually comparing all three documents, the procurement team uploads the contracts to ProcureIQ.

The system extracts the relevant information and prepares a structured comparison.

| Parameter | Vendor A | Vendor B | Vendor C |
|---|---|---|---|
| Total Price | ₹10,00,000 | ₹9,00,000 | ₹9,50,000 |
| Delivery | 15 days | 25 days | 20 days |
| Warranty | 2 years | 1 year | 3 years |
| Advance | 30% | 50% | 20% |
| Replacement | Available | Not specified | Available |

*Illustrative data only.*

ProcureIQ can then help the procurement team understand:

- Which vendor offers the lowest price?
- Which vendor delivers the fastest?
- Which vendor offers the best warranty?
- Which vendor requires the lowest advance?
- Are any important contractual conditions missing?

The procurement team can also ask the AI Procurement Assistant for further explanations and supporting contract references.

---

## 12. Security and Responsible AI

Procurement contracts may contain confidential commercial information. ProcureIQ aims to follow responsible document-handling practices.

Planned security measures include:

- API keys stored in environment variables.
- `.env` files excluded from Git.
- Server-side Gemini API calls.
- PDF file-type and size validation.
- Controlled file access.
- Secure handling of uploaded documents.
- Appropriate error handling.
- No exposure of confidential contract content through public repositories.

ProcureIQ is designed as a decision-support tool. AI-generated findings should be reviewed by authorized procurement professionals before contractual or financial decisions are finalized.

---

## 13. Installation and Setup

### Prerequisites

Install the following:

- Node.js (LTS version)
- npm
- Git
- Visual Studio Code
- MongoDB Atlas account
- Google AI Studio API key

### Step 1: Clone the Repository

```bash
git clone https://github.com/shravanipaygude/ProcureIQ.git
cd ProcureIQ
```

### Step 2: Set Up the Frontend

```bash
cd client
npm install
npm run dev
```

### Step 3: Set Up the Backend

Open another terminal:

```bash
cd server
npm install
npm run dev
```

### Step 4: Configure Environment Variables

Copy `client/.env.example` to `client/.env` (optional in development because Vite proxies `/api` to `http://localhost:5000`):

```env
VITE_API_BASE_URL=/api
```

Copy `server/.env.example` to `server/.env` and replace the placeholder values with your actual credentials:

```env
PORT=5000
MONGO_URI=
GEMINI_API_KEY=
GEMINI_MODEL=gemini-2.5-flash
MAX_UPLOAD_SIZE_MB=15
CLIENT_URL=
```

*(Note: `GEMINI_MODEL`, `MAX_UPLOAD_SIZE_MB`, and `CLIENT_URL` are optional. `GEMINI_API_KEY` is required for `POST /api/contracts/analyze`.)*

### Optional: Run Frontend and Backend Together

From the project root directory (after installing dependencies in root, `client`, and `server`):

```bash
npm install
npm run dev
```

This starts the frontend on `http://localhost:5173` and the backend API on `http://localhost:5000`.

**Important:** Never commit `.env` files, API keys or database credentials to GitHub.

---

## 14. Development Roadmap

| Phase | Planned Work |
|---|---|
| Phase 1 | GitHub setup and project foundation |
| Phase 2 | Frontend structure and dashboard UI |
| Phase 3 | Backend setup and API development |
| Phase 4 | PDF upload and text extraction |
| Phase 5 | Gemini-based contract extraction |
| Phase 6 | Vendor comparison and scoring engine |
| Phase 7 | Risk identification |
| Phase 8 | AI Procurement Assistant |
| Phase 9 | Dashboard integration and reporting |
| Phase 10 | Testing, deployment and final presentation |

---

## 15. Team Collaboration

ProcureIQ is being developed collaboratively as part of HACKDAY 2.0.

The development process uses Git and GitHub for version control and collaboration.

### Planned Branch Strategy

```text
main
  |
  └── develop
        |
        ├── feature/frontend
        |
        └── feature/backend-ai
```

- `main` – Stable project version.
- `develop` – Integration branch.
- `feature/frontend` – Frontend development.
- `feature/backend-ai` – Backend and AI development.

Changes are integrated through pull requests and reviewed before merging into the stable branch.

---

## 16. Expected Impact

ProcureIQ aims to create value for procurement teams by:

- Reducing manual contract-review effort.
- Improving visibility into vendor terms.
- Making supplier comparisons more systematic.
- Identifying potentially risky or missing clauses.
- Supporting faster and more informed procurement decisions.
- Improving transparency through source-backed AI insights.

The platform can potentially be extended to enterprise procurement workflows and larger-scale supplier management systems.

---

## 17. Future Scope

Potential future enhancements include:

- OCR support for scanned PDF contracts.
- Advanced semantic search across large contract collections.
- Contract version comparison.
- Historical vendor performance analysis.
- Automated contract change detection.
- Integration with ERP and procurement management systems.
- Multi-language contract processing.
- Custom procurement scoring profiles.
- Exportable PDF and Excel reports.
- Role-based access control.
- Enterprise-level document management.

---

## 18. Hackathon Information

| Detail | Information |
|---|---|
| Event | HACKDAY 2.0 |
| Problem Statement | IND07 – Natural Language Procurement Contract Extraction and Vendor Analysis |
| Project Name | ProcureIQ |
| Category | AI / Machine Learning / Enterprise Technology |
| Development | 24-Hour Hackathon Project |

---

## 19. Contributors

Developed by the ProcureIQ team.

Contributions, suggestions and feedback are welcome.

---

## 20. License

This project is currently developed for HACKDAY 2.0. Licensing terms can be defined before public distribution.

---

## 21. Hackathon Demonstration Workflow

Follow this end-to-end demo sequence using real procurement PDFs (no fabricated vendor data):

1. **Open Dashboard (`/dashboard`)** — Show live MongoDB-derived KPI cards, risk distribution, vendor overview, and insights.
2. **Upload Procurement PDFs (`/analysis?tab=upload`)** — Drag and drop 2+ real vendor PDFs (assign vendor labels; confirm PDF type/size validation).
3. **Run Gemini Extraction (`/analysis?tab=extract`)** — Inspect structured terms, `documentType` classification (`tender`, `quotation`, `contract`, `purchase_order`), missing fields labeled `"Not found"`, and metadata.
4. **Review Evidence (`/analysis?tab=evidence`)** — Verify verbatim source quotes, page references (validated against PDF page count), and confidence levels.
5. **Compare Vendors (`/comparison`)** — Select 2+ saved contracts and run deterministic weighted scoring with missing-data renormalization and currency mismatch checks.
6. **Audit Contractual Risks (`/insights?tab=risks`)** — Run Risk Detection to inspect evidenced risks separated from missing-clause document gaps.
7. **Analyse TCO (`/comparison?tab=tco`)** — Run TCO extraction across 1-, 3-, and 5-year horizons, showing duplicate `base_price` protection, missing cost components, and multi-vendor completeness ranking.
8. **Review Recommendations (`/comparison`)** — Show explainable awards (`Best Overall`, `Lowest Cost`, `Best Warranty`, `Fastest Delivery`, `Lowest Risk`, `Best Value`) with confidence notes and negotiation opportunities.
9. **Simulate Priorities (`/simulator`)** — Adjust criterion sliders (total = 100%) and save/compare scenarios to demonstrate real-time ranking shifts.
10. **Ask AI Procurement Assistant (`/insights?tab=assistant`)** — Ask contract-specific questions grounded in retrieved passages, deterministic scores, and verified citations.
11. **View & Export Reports (`/reports`)** — Filter live MongoDB records across all pages and export filtered views via formula-safe **CSV** or **JSON**.

---

## 22. Phase 5 Verification Commands

```powershell
node --test server/tests/*.test.js
npm run build --prefix client
```

*(Automated test files: `comparisonEngine.test.js` (10), `phase3Intelligence.test.js` (11), `phase4Integration.test.js` (5), `phase5Validation.test.js` (5) — 31 unit/integration tests total.)*

---
