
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

## 10. Proposed API Endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/analyses` | Create procurement analysis |
| POST | `/api/analyses/:id/contracts` | Upload vendor contracts |
| POST | `/api/analyses/:id/extract` | Extract contract information |
| GET | `/api/analyses/:id` | Retrieve analysis details |
| GET | `/api/analyses/:id/comparison` | Get vendor comparison |
| POST | `/api/analyses/:id/chat` | Ask the AI Procurement Assistant |
| GET | `/api/analyses/:id/report` | Retrieve or generate comparison report |

*These endpoints represent the proposed API design and may evolve during implementation.*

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
MONGO_URI=your_mongodb_connection_string
GEMINI_API_KEY=your_gemini_api_key
```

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
