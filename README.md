# 🏥 AIIMS — AI-Powered Inventory Management System

A modern, enterprise-grade **Inventory Management System** with a **React** dashboard frontend and an **ASP.NET Core (.NET 10)** backend, built following **Clean Architecture** principles. Features a built-in **AI-powered Inventory Assistant** for real-time warehouse decision support. Designed for hospitals, warehouses, and large-scale inventory operations with built-in analytics, conversational AI, JWT authentication, and Docker-ready deployment.

---

## ✨ Features

- **Real-Time Dashboard** — Live KPIs, stock summaries, and activity feed at a glance
- **Inventory Management** — Full stock-in, stock-out, and transfer workflows
- **Transaction Ledger** — Searchable, paginated log of every inventory movement
- **Advanced Analytics** — Dead-stock detection, low-stock alerts, and reorder suggestions with interactive charts (Recharts)
- **🤖 AI Inventory Assistant** — Conversational AI chatbot powered by Claude with live data injection, smart offline fallback, and warehouse analyst-grade recommendations
- **JWT Authentication** — Secure login with automatic token refresh and 401 interception
- **Responsive UI** — Collapsible sidebar, mobile-friendly layout powered by Tailwind CSS 4
- **Dark Mode Ready** — Sleek dark-themed dashboard built for extended use
- **Docker Deployment** — Single-command containerized deployment for the backend

---

## 📐 Architecture

The solution follows a **Clean / Onion Architecture** on the backend with a decoupled **SPA** frontend:

```
AIIMS.slnx
├── ai-ims-frontend/             # React SPA — Dashboard UI
├── AIIMS.API/                   # Presentation layer — Controllers, Startup, Config
├── AIIMS.Application/           # Use cases — Service interfaces, DTOs, Business contracts
├── AIIMS.Domain/                # Core — Entities, Enums, Domain models (zero dependencies)
└── AIIMS.Infrastructure/        # Implementation — EF Core, Repositories, External services
```

### Dependency Flow

```
Frontend (React) ──HTTP──▶ API → Application → Domain
                           API → Infrastructure → Application → Domain
```

> **Domain** has no outward dependencies.  
> **Application** depends only on Domain.  
> **Infrastructure** implements Application interfaces and accesses Domain entities.  
> **API** wires everything together via Dependency Injection.  
> **Frontend** communicates with the API over HTTP via Axios.

---

## 🚀 Tech Stack

### Backend

| Layer            | Technology                                 |
| ---------------- | ------------------------------------------ |
| **Runtime**      | .NET 10                                    |
| **Web Framework**| ASP.NET Core Web API                       |
| **ORM**          | Entity Framework Core 10                   |
| **Database**     | PostgreSQL (Neon / any Postgres instance)  |
| **Auth**         | JWT Bearer Tokens                          |
| **Container**    | Docker (multi-stage build)                 |
| **Hosting**      | Railway / any container platform           |

### Frontend

| Layer            | Technology                                 |
| ---------------- | ------------------------------------------ |
| **Framework**    | React 19                                   |
| **Build Tool**   | Vite 8                                     |
| **Styling**      | Tailwind CSS 4                             |
| **Charts**       | Recharts 3                                 |
| **HTTP Client**  | Axios                                      |
| **Routing**      | React Router 7                             |
| **Icons**        | Lucide React                               |

---

## 🖥️ Frontend — Dashboard

The frontend is a single-page application located in `ai-ims-frontend/` that provides a complete inventory management dashboard.

### Pages

| Page              | Route             | Description                                                  |
| ----------------- | ----------------- | ------------------------------------------------------------ |
| **Login**         | `/login`          | JWT authentication with email & password                     |
| **Dashboard**     | `/dashboard`      | KPI stat cards, stock summary, recent activity               |
| **Inventory**     | `/inventory`      | Searchable inventory table with stock levels per item        |
| **Transactions**  | `/transactions`   | Paginated transaction log with type filters                  |
| **Analytics**     | `/analytics`      | Dead-stock, low-stock, and reorder charts & tables           |
| **AI Assistant**  | `/chatbot`        | Conversational AI inventory analyst with live data context   |

### Frontend Project Structure

```
ai-ims-frontend/
├── src/
│   ├── components/
│   │   ├── DataTable.jsx          # Reusable sortable/searchable table
│   │   ├── ErrorAlert.jsx         # Inline error notification
│   │   ├── LoadingSpinner.jsx     # Centered loading indicator
│   │   ├── PageHeader.jsx         # Page title component
│   │   ├── ProtectedRoute.jsx     # Auth guard for protected routes
│   │   └── StatCard.jsx           # KPI stat card with icon & trend
│   ├── hooks/
│   │   ├── useAuth.jsx            # Auth context & provider (login/logout/token)
│   │   ├── useFetch.js            # Generic data-fetching hook
│   │   └── useInventoryContext.js # AI context: live data aggregation + system prompt builder
│   ├── layouts/
│   │   └── DashboardLayout.jsx    # Sidebar + topbar shell with navigation
│   ├── pages/
│   │   ├── LoginPage.jsx          # Login form with validation
│   │   ├── DashboardPage.jsx      # Main dashboard with stat cards & charts
│   │   ├── InventoryPage.jsx      # Inventory listing
│   │   ├── TransactionsPage.jsx   # Transaction history
│   │   ├── AnalyticsPage.jsx      # Analytics & visualizations
│   │   └── ChatbotPage.jsx        # AI Inventory Assistant chat interface
│   ├── services/
│   │   ├── api.js                 # Axios instance with JWT interceptors
│   │   ├── authService.js         # Login API calls
│   │   ├── inventoryService.js    # Inventory & transaction API calls
│   │   ├── analyticsService.js    # Analytics API calls
│   │   ├── chatbotService.js      # Anthropic API relay client
│   │   └── mockChatService.js     # Smart offline fallback AI
│   ├── utils/
│   │   └── formatters.js          # Number, date, and currency formatters
│   ├── App.jsx                    # Root component with routing
│   ├── main.jsx                   # Vite entry point
│   └── index.css                  # Global styles & Tailwind directives
├── index.html
├── vite.config.js                 # Vite config with API proxy
├── eslint.config.js
└── package.json
```

---

## 📦 Domain Entities

The system models a comprehensive inventory domain with **29 entities** organized into logical groups:

| Group            | Entities                                                          |
| ---------------- | ----------------------------------------------------------------- |
| **Security**     | `Role`, `User`, `Shift`, `UserSession`                            |
| **Procurement**  | `Supplier`, `SupplierPerformance`, `PurchaseOrder`, `POItem`      |
| **Product**      | `Category`, `Unit`, `Item`, `ItemUnit`, `Barcode`                 |
| **Warehouse**    | `Warehouse`, `Zone`, `Location`                                   |
| **Inventory**    | `Stock`, `Batch`, `StockBatch`                                    |
| **Transactions** | `InventoryTransaction`, `Return`                                  |
| **Alerts**       | `StockThreshold`, `Alert`, `Notification`                         |
| **Logs**         | `SystemLog`, `ActivityLog`                                        |
| **Analytics**    | `StockHistory`, `DemandForecast`, `ReorderSuggestion`             |

---

## 🔌 API Endpoints

### Auth (`/api/auth`) — *Public*

| Method | Endpoint         | Description                   |
| ------ | ---------------- | ----------------------------- |
| POST   | `/api/auth/login`| Authenticate & receive JWT    |

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "yourpassword"
}
```

**Response:**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIs..."
}
```

---

### Inventory (`/api/inventory`) — *Requires Auth*

| Method | Endpoint                       | Description                          |
| ------ | ------------------------------ | ------------------------------------ |
| POST   | `/api/inventory/stock-in`      | Add stock to a location              |
| POST   | `/api/inventory/stock-out`     | Remove stock from a location         |
| POST   | `/api/inventory/transfer`      | Transfer stock between locations     |
| GET    | `/api/inventory/items`         | Get all inventory items              |
| GET    | `/api/inventory/item/{itemId}` | Get stock details for a specific item|
| GET    | `/api/inventory/transactions`  | Get all inventory transactions       |

**Stock In / Stock Out Request:**
```json
{
  "itemId": 1,
  "locationId": 1,
  "quantity": 100,
  "userId": 1
}
```

**Transfer Request:**
```json
{
  "itemId": 1,
  "fromLocationId": 1,
  "toLocationId": 2,
  "quantity": 50,
  "userId": 1
}
```

---

### Analytics (`/api/analytics`) — *Requires Auth*

| Method | Endpoint                           | Description                              |
| ------ | ---------------------------------- | ---------------------------------------- |
| GET    | `/api/analytics/deadstock/{days}`  | Get items with no movement in N days     |
| GET    | `/api/analytics/low-stock`         | Get items below stock threshold          |
| POST   | `/api/analytics/generate-reorder`  | Auto-generate reorder suggestions        |

### AI Chat (`/api/chat`) — *Requires Auth*

| Method | Endpoint            | Description                                      |
| ------ | ------------------- | ------------------------------------------------ |
| POST   | `/api/chat/relay`   | Secure relay to Anthropic Claude API              |

**Request Body** (forwarded as-is to Anthropic):
```json
{
  "model": "claude-sonnet-4-20250514",
  "max_tokens": 1024,
  "system": "<dynamically generated system prompt with live inventory data>",
  "messages": [
    { "role": "user", "content": "Show low stock items" }
  ]
}
```

**Response:** Returns the raw Anthropic API response JSON to the frontend.

---

## 🤖 AI Inventory Assistant

The AI-IMS platform includes a fully integrated **AI-powered warehouse assistant** built directly into the React dashboard. The assistant combines live warehouse inventory data, analytics endpoints, reorder intelligence, deadstock analysis, and conversational AI to provide a **real-time inventory decision support experience** for warehouse managers and staff.

### Core AI Capabilities

| Capability | Description |
| --- | --- |
| 📦 Stock Analysis | Analyze live inventory stock levels with exact quantities |
| 🔴 Stockout Detection | Identify low-stock and critical stockout risks |
| 🔄 Reorder Intelligence | Generate smart reorder recommendations with supplier info |
| 📊 Deadstock Analysis | Identify idle inventory with liquidation strategies |
| 📋 Transaction Insights | Summarize warehouse activity and detect anomalies |
| 💰 Financial Risk | Calculate overstock cost, dead capital, and revenue risk |
| 🏭 Health Assessment | Warehouse health scoring with prioritized actions |
| 🏷️ Discount Strategy | Deadstock clearance pricing and bundle recommendations |

The assistant behaves like a **real warehouse operations analyst** — not a generic chatbot.

---

### 🧠 AI Architecture — Request Flow

```
User Message
    │
    ▼
React Chat UI (ChatbotPage.jsx)
    │
    ├─── useInventoryContext.js
    │    ├── GET  /api/inventory/items
    │    ├── GET  /api/analytics/low-stock
    │    ├── GET  /api/analytics/deadstock/30
    │    ├── GET  /api/inventory/transactions
    │    └── POST /api/analytics/generate-reorder
    │    └──▶ Builds dynamic system prompt with live data
    │
    ▼
chatbotService.js
    │
    ├── PRIMARY PATH:
    │   Axios POST → /api/chat/relay (JWT attached)
    │       │
    │       ▼
    │   ChatController.cs (.NET Backend)
    │       ├── JWT Validation
    │       ├── Anthropic API Key Injection (server-side)
    │       ├── Forward to https://api.anthropic.com/v1/messages
    │       └── Return Claude response to frontend
    │
    └── FALLBACK PATH (automatic on any error):
        mockChatService.js
            ├── Keyword-based Intent Detection
            ├── Smart Warehouse Analyst Responses
            ├── Rich Markdown Report Generation
            └── Realistic 800–1500ms Simulated Delay
```

---

### 🔐 Secure Anthropic Relay

The chatbot **never exposes Anthropic API keys to the frontend**. All AI requests flow through a secure backend relay:

| Layer | Responsibility |
| --- | --- |
| **Frontend** | Sends authenticated `POST /api/chat/relay` with JWT token |
| **ChatController.cs** | Validates JWT, injects `x-api-key` header, forwards to Anthropic |
| **Anthropic API** | Processes the Claude request, returns AI response |
| **Backend** | Returns response JSON to frontend, handles errors as 502 |

**Security benefits:**
- Zero API key exposure to browser / network inspector
- JWT-protected AI access — only authenticated users can use the assistant
- Centralized request logging and observability
- Server-side timeout handling (30 seconds)
- Graceful error responses (`502 — AI service unavailable`)

---

### ⚡ Smart Offline Fallback System

A production-grade fallback ensures the AI assistant **always responds**, even when:

- Anthropic API is unreachable
- Internet connection is lost
- API rate limits are hit
- Backend relay fails
- API key is missing or expired

The system automatically and silently switches to **Demo Mode**, powered by `mockChatService.js`:

| Status | Indicator | Meaning |
| --- | --- | --- |
| 🟢 AI Connected | Green badge | Live Anthropic Claude AI is active |
| 🟡 Demo Mode | Amber badge | Offline smart fallback is active |

This guarantees **uninterrupted demo and presentation capability** with zero configuration.

---

### 🧩 Mock AI Intelligence

The mock service provides warehouse analyst-quality responses with:

| Feature | Implementation |
| --- | --- |
| Intent Detection | 12 keyword categories mapped to response generators |
| Warehouse Context | Realistic dummy data: 10 items, 3 deadstock, 3 suppliers, 5 transactions |
| Markdown Responses | Tables, bullet lists, headers, bold highlights, emoji indicators |
| Simulated Delay | Random 800–1500ms delay to mimic real AI processing |
| Response Variation | 2–3 variants per intent to avoid repetitive answers |
| Financial Metrics | ₹ currency with realistic cost/risk calculations |
| Actionable Insights | Reorder quantities, supplier contacts, discount strategies |

**Supported Intents:**

```
low stock · deadstock · reorder · inventory health · transactions
financial risk · discount strategy · supplier returns
barcode/GPS (future) · demand forecast · greeting · general
```

---

### 📊 Live Inventory Context Injection

Before **every AI request**, the system dynamically fetches fresh warehouse data from 5 endpoints in parallel:

```bash
GET  /api/inventory/items           # Full item list (capped at 100)
GET  /api/analytics/low-stock       # Below-threshold items
GET  /api/analytics/deadstock/30    # No movement in 30 days
GET  /api/inventory/transactions    # Recent movements (last 20)
POST /api/analytics/generate-reorder # Reorder suggestions
```

This data is formatted into a structured **system prompt** injected into every Claude request, ensuring responses are always **context-aware and data-driven** — never hallucinated.

**Optimizations:**
- 60-second cache prevents redundant API calls
- `Promise.allSettled()` ensures partial failures don't block the chat
- Failed endpoints are noted in the system prompt as "Data unavailable"
- Items capped at 100, transactions at 20 for token efficiency

---

### 🖥️ AI Chat UI Features

| Feature | Description |
| --- | --- |
| Full-Screen Chat Interface | Integrated inside the dashboard layout with dark theme |
| Typing Indicator | Animated 3-dot bounce while AI is processing |
| Markdown Rendering | Tables, bold text, bullet lists, headers, code spans |
| Quick Action Chips | 6 one-click prompts: health check, low stock, deadstock, reorder, financial risk, activity |
| Copy Message | Clipboard copy button on every AI response |
| Auto Scroll | Always focuses the latest message |
| Auto Resize Input | Textarea grows with content, max 4 lines |
| Character Counter | 500-char limit with amber warning at 80% |
| Message Timestamps | Every message tracked with formatted time |
| Clear Chat | Reset conversation instantly, keeps welcome message |
| Connection Status | Real-time 🟢 AI Connected / 🟡 Demo Mode indicator |

---

### ⚙️ AI Performance Optimizations

| Optimization | Purpose |
| --- | --- |
| 60-second data cache | Reduce unnecessary API traffic between messages |
| Parallel API fetching | `Promise.allSettled()` for faster context loading |
| 20-message history cap | Reduced token usage per Claude request |
| Axios JWT interceptors | Automatic auth handling, no manual token management |
| Named `HttpClient` | Efficient backend HTTP connection reuse |
| Lazy fallback activation | Mock service loaded only when needed |
| Capped system prompt | Max 100 items + 20 transactions to stay within token limits |

---

### 📁 AI Chatbot File Structure

```
AIIMS.API/
└── Controllers/
    └── ChatController.cs           # Secure Anthropic API relay

ai-ims-frontend/src/
├── pages/
│   └── ChatbotPage.jsx             # Full chat UI with fallback wiring
├── services/
│   ├── chatbotService.js           # Anthropic relay client (Axios + JWT)
│   └── mockChatService.js          # Smart offline fallback (12 intents)
└── hooks/
    └── useInventoryContext.js      # Live data aggregation + system prompt builder
```

---

### 🔮 Planned AI Enhancements

| Feature | Status |
| --- | --- |
| Predictive demand forecasting | 🔜 Coming Soon |
| Voice-enabled warehouse assistant | 🔜 Planned |
| OCR invoice scanning | 🔜 Planned |
| Barcode intelligence & expiry alerts | 🔜 Planned |
| GPS warehouse zone tracking | 🔜 Planned |
| Multi-language AI support | 🔜 Planned |
| AI-generated procurement planning | 🔜 Planned |
| Export AI reports to PDF/Excel | 🔜 Planned |
| Smart supplier recommendations | 🔜 Planned |
| Inventory anomaly detection | 🔜 Planned |

---

## ⚙️ Getting Started

### Prerequisites

- [.NET 10 SDK](https://dotnet.microsoft.com/download/dotnet/10.0)
- [Node.js 20+](https://nodejs.org/) (for the frontend)
- [PostgreSQL](https://www.postgresql.org/) (local or hosted — e.g., [Neon](https://neon.tech))
- [Docker](https://www.docker.com/) *(optional, for containerized deployment)*

### 1. Clone the Repository

```bash
git clone https://github.com/codesandstorm/ai-ims-backend.git
cd ai-ims-backend
```

### 2. Configure the Database

Update the connection string in `AIIMS.API/appsettings.Development.json`:

```json
{
  "ConnectionStrings": {
    "DefaultConnection": "Host=<your-host>;Port=5432;Database=<your-db>;Username=<user>;Password=<password>;SSL Mode=Require;Trust Server Certificate=true"
  },
  "Jwt": {
    "Key": "<your-jwt-secret-key>",
    "Issuer": "AIIMS",
    "Audience": "AIIMS_USERS"
  }
}
```

### 3. Apply Migrations

```bash
dotnet ef database update --project AIIMS.Infrastructure --startup-project AIIMS.API
```

### 4. Run the Backend

```bash
dotnet run --project AIIMS.API
```

The API will be available at `http://localhost:5064` (or the port configured in `launchSettings.json`).

### 5. Run the Frontend

```bash
cd ai-ims-frontend
npm install
npm run dev
```

The dashboard will be available at `http://localhost:5173`. The Vite dev server proxies all `/api` requests to the backend at `http://localhost:8080`.

#### Frontend Environment Variables

| Variable         | Default | Description                              |
| ---------------- | ------- | ---------------------------------------- |
| `VITE_API_URL`   | `/api`  | Base URL for API calls (override for production) |

---

## 🐳 Docker Deployment

### Build the Backend Image

```bash
docker build -t aiims-api .
```

### Run the Backend Container

```bash
docker run -d \
  -p 8080:8080 \
  -e ConnectionStrings__DefaultConnection="<your-connection-string>" \
  -e Jwt__Key="<your-jwt-secret>" \
  -e Jwt__Issuer="AIIMS" \
  -e Jwt__Audience="AIIMS_USERS" \
  aiims-api
```

The API will be available at `http://localhost:8080`.

### Build the Frontend for Production

```bash
cd ai-ims-frontend
npm run build
```

The production bundle is output to `ai-ims-frontend/dist/` and can be served by any static file server (Nginx, Vercel, Netlify, etc.).

---

## 🔐 Authentication

The API uses **JWT Bearer Token** authentication.

1. Call `POST /api/auth/login` with valid credentials to receive a token.
2. Include the token in the `Authorization` header for protected endpoints:

```
Authorization: Bearer eyJhbGciOiJIUzI1NiIs...
```

**JWT Configuration:**
- Issuer & audience validation enabled
- Token lifetime validation enabled
- Zero clock skew (strict expiration)

**Frontend Auth Flow:**
- Token is stored in `localStorage` under the key `aiims_token`
- Axios interceptor automatically attaches the token to every request
- A global 401 response interceptor clears the session and redirects to `/login`

---

## 🗂️ Full Project Structure

```
ai-ims-backend/
│
├── AIIMS.API/
│   ├── Controllers/
│   │   ├── AuthController.cs           # Login endpoint
│   │   ├── InventoryController.cs      # Stock CRUD & transfers
│   │   ├── AnalyticsController.cs      # Dead stock, low stock, reorder
│   │   └── ChatController.cs           # Secure Anthropic AI relay
│   ├── Program.cs                      # DI, middleware, JWT, HttpClient config
│   ├── appsettings.json
│   └── appsettings.Development.json
│
├── AIIMS.Application/
│   ├── Auth/
│   │   └── IAuthService.cs             # Auth contract
│   └── Services/
│       ├── IInventoryService.cs         # Inventory contract
│       └── IAnalyticsService.cs         # Analytics contract
│
├── AIIMS.Domain/
│   └── Entities/                        # 29 domain entities
│
├── AIIMS.Infrastructure/
│   ├── Auth/
│   │   └── AuthService.cs              # JWT generation & login logic
│   ├── Data/
│   │   └── AppDbContext.cs             # EF Core DbContext
│   ├── Migrations/                      # EF Core migrations
│   ├── Repositories/
│   │   ├── IGenericRepository.cs       # Generic repo interface
│   │   └── GenericRepository.cs        # Generic repo implementation
│   └── Services/
│       ├── InventoryService.cs         # Inventory business logic
│       └── AnalyticsService.cs         # Analytics business logic
│
├── ai-ims-frontend/                     # React SPA (see frontend section)
├── Dockerfile                           # Backend multi-stage Docker build
├── AIIMS.slnx                           # Solution file
└── README.md
```

---

## 🧪 Testing the API

You can use the included HTTP file or any API client:

### Using the `.http` file (VS / VS Code)

Open `AIIMS.API/AIIMS.API.http` and send requests directly from your editor.

### Using cURL

```bash
# Login
curl -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@aiims.com","password":"admin123"}'

# Get all items (with token)
curl http://localhost:8080/api/inventory/items \
  -H "Authorization: Bearer <your-token>"

# Stock In
curl -X POST http://localhost:8080/api/inventory/stock-in \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <your-token>" \
  -d '{"itemId":1,"locationId":1,"quantity":100,"userId":1}'
```

---

## 🛣️ Environment Variables

### Backend

| Variable                                | Description                  |
| --------------------------------------- | ---------------------------- |
| `ConnectionStrings__DefaultConnection`  | PostgreSQL connection string |
| `Jwt__Key`                              | JWT signing secret key       |
| `Jwt__Issuer`                           | JWT issuer claim             |
| `Jwt__Audience`                         | JWT audience claim           |
| `Anthropic__ApiKey`                     | Anthropic Claude API key (optional — mock fallback works without it) |

### Frontend

| Variable         | Description                                              |
| ---------------- | -------------------------------------------------------- |
| `VITE_API_URL`   | API base URL (defaults to `/api`, proxied by Vite in dev)|

---

## 📄 License

This project is proprietary. All rights reserved.

---

<p align="center">
  Built with ❤️ using .NET 10, React 19, Claude AI & Clean Architecture
</p>
