# 🏥 AIIMS — AI-Powered Inventory Management System

A modern, enterprise-grade **Inventory Management System** with a **React** dashboard frontend and an **ASP.NET Core (.NET 10)** backend, built following **Clean Architecture** principles. Designed for hospitals, warehouses, and large-scale inventory operations with built-in analytics, JWT authentication, and Docker-ready deployment.

---

## ✨ Features

- **Real-Time Dashboard** — Live KPIs, stock summaries, and activity feed at a glance
- **Inventory Management** — Full stock-in, stock-out, and transfer workflows
- **Transaction Ledger** — Searchable, paginated log of every inventory movement
- **Advanced Analytics** — Dead-stock detection, low-stock alerts, and reorder suggestions with interactive charts (Recharts)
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
│   │   └── useFetch.js            # Generic data-fetching hook
│   ├── layouts/
│   │   └── DashboardLayout.jsx    # Sidebar + topbar shell with navigation
│   ├── pages/
│   │   ├── LoginPage.jsx          # Login form with validation
│   │   ├── DashboardPage.jsx      # Main dashboard with stat cards & charts
│   │   ├── InventoryPage.jsx      # Inventory listing
│   │   ├── TransactionsPage.jsx   # Transaction history
│   │   └── AnalyticsPage.jsx      # Analytics & visualizations
│   ├── services/
│   │   ├── api.js                 # Axios instance with JWT interceptors
│   │   ├── authService.js         # Login API calls
│   │   ├── inventoryService.js    # Inventory & transaction API calls
│   │   └── analyticsService.js    # Analytics API calls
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
│   │   └── AnalyticsController.cs      # Dead stock, low stock, reorder
│   ├── Program.cs                      # DI, middleware, JWT config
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

### Frontend

| Variable         | Description                                              |
| ---------------- | -------------------------------------------------------- |
| `VITE_API_URL`   | API base URL (defaults to `/api`, proxied by Vite in dev)|

---

## 📄 License

This project is proprietary. All rights reserved.

---

<p align="center">
  Built with ❤️ using .NET 10, React 19 & Clean Architecture
</p>
