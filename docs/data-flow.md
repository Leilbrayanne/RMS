# REMS — Data Flow Documentation
> Real Estate Management System | Douala, Cameroon | Version 1.0

---

## 1. System Architecture Overview

The REMS application follows a 3-tier architecture: a React frontend, an Express backend API, and an in-memory data store (upgradeable to a real database).

```mermaid
graph TB
    subgraph CLIENT["🖥️ Frontend — React + TypeScript + Vite (Port 5173)"]
        HP[HomePage]
        LP[LoginPage]
        DB[Dashboard]
        PR[Properties]
        TN[Tenants]
        MT[Maintenance]
        FN[Finance]
        PM[PaymentModal]
    end

    subgraph AUTH["🔐 Auth Layer"]
        AC[AuthContext]
        PR2[ProtectedRoute]
        LC[LanguageContext EN/FR]
    end

    subgraph API["⚙️ Backend — Express + TypeScript (Port 5000)"]
        SV[server.ts]
        RT[routes.ts]
        DB2[(In-Memory Store)]
    end

    HP -->|Navigate /login| LP
    LP -->|Authenticate| AC
    AC -->|Valid| PR2
    PR2 -->|Render| DB
    DB & PR & TN & MT & FN -->|HTTP Requests| SV
    SV --> RT --> DB2
    DB2 -->|JSON Response| RT --> SV
    PM -->|Payment Event| FN
    LC -->|t() translations| CLIENT
```

---

## 2. User Authentication Flow

```mermaid
flowchart TD
    A([User visits REMS]) --> B[HomePage /]
    B --> C{Clicks Login}
    C --> D[LoginPage /login]
    D --> E[Select Role:\nLandlord or Tenant]
    E --> F[Enter email + password]
    F --> G{AuthContext.login}
    G -->|Credentials match| H[Store user in state\n+ localStorage]
    G -->|Invalid credentials| I[Show error message]
    H --> J{Role?}
    J -->|landlord| K[Full Dashboard\nAll modules visible]
    J -->|tenant| L[Limited Dashboard\nProperties + Maintenance only]
    K --> M[/dashboard route]
    L --> M
    M --> N{Unauthenticated\naccess attempt?}
    N -->|Yes| O[ProtectedRoute\nredirects to /login]
    N -->|No| P[Render App]
```

### Role Permissions Matrix

| Module | Landlord | Tenant |
|---|---|---|
| Dashboard | ✅ Full view | ✅ Limited view |
| Properties | ✅ CRUD | ✅ Own property only |
| Tenants | ✅ Full CRUD | ❌ Hidden |
| Maintenance | ✅ All requests | ✅ Own requests only |
| Finance | ✅ Full ledger | ❌ Hidden |
| Payments | ✅ Record | ✅ MTN/Orange/Card |

---

## 3. Data Entity Relationships

```mermaid
erDiagram
    PROPERTY {
        string id PK
        string name
        string address
        number price_fcfa
        string type
        number bedrooms
        number bathrooms
        string status
        string image
        number size_sqm
        number yearBuilt
    }

    TENANT {
        string id PK
        string name
        string email
        string phone
        string propertyId FK
        string rentStatus
        string leaseStart
        string leaseEnd
        number rentAmount_fcfa
    }

    MAINTENANCE_REQUEST {
        string id PK
        string propertyId FK
        string tenantId FK
        string title
        string description
        string priority
        string status
        string dateSubmitted
    }

    TRANSACTION {
        string id PK
        string propertyId FK
        string propertyName
        string tenantName
        number amount_fcfa
        string type
        string date
        string status
    }

    PROPERTY ||--o{ TENANT : "leased to"
    PROPERTY ||--o{ MAINTENANCE_REQUEST : "has"
    PROPERTY ||--o{ TRANSACTION : "generates"
    TENANT ||--o{ MAINTENANCE_REQUEST : "submits"
    TENANT ||--o{ TRANSACTION : "involved in"
```

---

## 4. API Request Flow

```mermaid
sequenceDiagram
    participant U as User (Browser)
    participant C as React Component
    participant S as App State (useState)
    participant A as Express API
    participant D as In-Memory Store

    U->>C: User action (e.g. Add Property)
    C->>S: Call handler (e.g. handleAddProperty)
    S->>A: HTTP POST /api/properties
    A->>D: Insert new property record
    D-->>A: Return created record
    A-->>S: JSON response {id, name, ...}
    S->>S: setProperties([newProp, ...prev])
    S->>S: localStorage.setItem('rems_properties', ...)
    S-->>C: React re-render with new state
    C-->>U: UI updates instantly
```

### REST API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/properties` | List all properties |
| POST | `/api/properties` | Create new property |
| PUT | `/api/properties/:id` | Update property |
| DELETE | `/api/properties/:id` | Delete property + cascade tenants |
| GET | `/api/tenants` | List all tenants |
| POST | `/api/tenants` | Sign new lease |
| DELETE | `/api/tenants/:id/terminate` | End lease, mark property Vacant |
| GET | `/api/maintenance` | List maintenance requests |
| POST | `/api/maintenance` | Submit new request |
| PUT | `/api/maintenance/:id/status` | Update request status |
| GET | `/api/finance` | List transactions |
| POST | `/api/finance` | Record transaction |
| GET | `/health` | Server health check |

---

## 5. Payment Processing Flow

```mermaid
flowchart TD
    A([Tenant selects Make Payment]) --> B[PaymentModal opens]
    B --> C{Select Payment Method}
    C -->|MTN Mobile Money| D[Enter phone: 6XX XXX XXX]
    C -->|Orange Money| E[Enter phone: 6XX XXX XXX]
    C -->|Credit Card| F[Enter card details\nnumber, expiry, CVV]
    D & E & F --> G[Click Payer maintenant]
    G --> H[Frontend validates inputs]
    H --> I[Loading spinner 2s]
    I --> J[Generate reference\nREMS-XXXXXXXX]
    J --> K[Show success animation ✓]
    K --> L[onPaymentSuccess callback]
    L --> M[POST /api/finance\nlog transaction]
    M --> N[Update tenant rentStatus to Paid]
    N --> O[Finance ledger updated]
    O --> P([Payment complete])

    style C fill:#1e293b,color:#f1f5f9
    style J fill:#064e3b,color:#6ee7b7
    style K fill:#064e3b,color:#6ee7b7
```

### Payment Methods Supported

| Method | Color | Prefix | Currency |
|---|---|---|---|
| MTN Mobile Money | 🟡 Gold #FFCC00 | 67x, 68x, 65x | FCFA (XAF) |
| Orange Money | 🟠 Orange #FF6600 | 69x, 65x, 66x | FCFA (XAF) |
| Credit Card | 🔵 Indigo #6366F1 | Visa / Mastercard | FCFA (XAF) |

---

## 6. CRUD Operations Flow

| Entity | Create Trigger | Read Trigger | Update Trigger | Delete Trigger |
|---|---|---|---|---|
| **Property** | "Add Property" form submit | Page load / filter | Edit modal submit | Delete button confirm |
| **Tenant** | "Sign Lease" form submit | Page load / search | — | "End Lease" confirm |
| **Maintenance** | "New Request" form submit | Page load / kanban | Status dropdown change | — |
| **Transaction** | Manual add OR auto-logged | Page load / search | — | — |

### Auto-logged Transactions
These transactions are created automatically by the system without user input:

| Trigger Action | Transaction Created |
|---|---|
| Add Property | Expense: −150,000 FCFA (registration fee) |
| Sign New Lease | Rent: +rentAmount FCFA (first month) |
| Resolve Maintenance | Maintenance: −35k/85k/175k FCFA (by priority) |

---

## 7. State Management Flow

```mermaid
graph TD
    subgraph "App.tsx (Root State)"
        P[properties state]
        T[tenants state]
        M[maintenanceRequests state]
        TX[transactions state]
    end

    subgraph "useEffect — localStorage Sync"
        LS1[rems_properties]
        LS2[rems_tenants]
        LS3[rems_maintenance]
        LS4[rems_transactions]
    end

    subgraph "Child Components (Props)"
        DB[Dashboard.tsx]
        PR[Properties.tsx]
        TN[Tenants.tsx]
        MT[Maintenance.tsx]
        FN[Finance.tsx]
        SB[Sidebar.tsx]
    end

    P -->|onChange| LS1
    T -->|onChange| LS2
    M -->|onChange| LS3
    TX -->|onChange| LS4

    LS1 -->|init read| P
    LS2 -->|init read| T
    LS3 -->|init read| M
    LS4 -->|init read| TX

    P & T & M & TX -->|props| DB
    P -->|props| PR
    T & P -->|props| TN
    M & P & T -->|props| MT
    TX & P -->|props| FN
```

---

## 8. Internationalization (i18n) Flow

```mermaid
flowchart LR
    A[User clicks FR or EN toggle] --> B[setLanguage called]
    B --> C[LanguageContext state updated]
    C --> D[localStorage rems_language saved]
    C --> E[t function re-memoized]
    E --> F{Component calls t key}
    F -->|e.g. t nav.dashboard| G{translations[language][nav][dashboard]}
    G -->|language = fr| H["Tableau de bord"]
    G -->|language = en| I["Dashboard"]
    H & I --> J[Component re-renders with new string]
```

### Translation Coverage

| Section | Keys (EN/FR) |
|---|---|
| Navigation | 10 keys |
| HomePage | 22 keys |
| LoginPage | 12 keys |
| Dashboard | 12 keys |
| Properties | 18 keys |
| Tenants | 12 keys |
| Maintenance | 11 keys |
| Finance | 12 keys |
| Payment | 14 keys |
| Common | 12 keys |
| **Total** | **~135 translation keys** |

---

## 9. Complete Data Flow — Start to End

```mermaid
journey
    title REMS User Journey — Landlord
    section Discovery
      Visit HomePage: 5: User
      Read features in FR: 5: User
      Click Commencer: 5: User
    section Authentication
      Land on LoginPage: 5: User
      Select Landlord role: 5: User
      Enter admin@rems.cm credentials: 5: User
      Click Se connecter: 5: User, System
      AuthContext validates: 5: System
      Redirect to /dashboard: 5: System
    section Property Management
      View Dashboard overview: 5: User
      Navigate to Properties: 5: User
      Add new property in Douala: 5: User
      System logs 150k FCFA expense: 5: System
    section Tenant Management
      Navigate to Tenants: 5: User
      Sign new lease: 5: User
      System records rent transaction: 5: System
      Property marked Occupied: 5: System
    section Payment Collection
      Tenant opens PaymentModal: 5: User
      Select MTN Mobile Money: 5: User
      Enter phone number: 5: User
      System processes payment: 5: System
      Reference number generated: 5: System
      Transaction logged in Finance: 5: System
    section Maintenance
      Tenant submits repair request: 5: User
      Landlord updates to In Progress: 5: User
      Marks Resolved: 5: User
      System charges maintenance cost: 5: System
```

---

## 10. Project File Structure

```
REMS/
├── frontend/                    # React + TypeScript + Vite
│   ├── src/
│   │   ├── auth/
│   │   │   ├── AuthContext.tsx  # Login/logout, user state
│   │   │   └── ProtectedRoute.tsx # Route guard
│   │   ├── i18n/
│   │   │   ├── translations.ts  # EN/FR string maps (~135 keys)
│   │   │   └── LanguageContext.tsx # t() provider
│   │   ├── pages/
│   │   │   ├── HomePage.tsx     # Public landing page
│   │   │   ├── HomePage.css
│   │   │   ├── LoginPage.tsx    # Role-based login
│   │   │   └── LoginPage.css
│   │   ├── components/
│   │   │   ├── Sidebar.tsx      # Nav + language + logout
│   │   │   ├── Dashboard.tsx    # Stats overview
│   │   │   ├── Properties.tsx   # Property CRUD grid
│   │   │   ├── Tenants.tsx      # Lease management
│   │   │   ├── Maintenance.tsx  # Kanban board
│   │   │   ├── Finance.tsx      # Transaction ledger
│   │   │   └── PaymentModal.tsx # MTN/Orange/Card
│   │   ├── mockData.ts          # Douala, FCFA seed data
│   │   ├── types.ts             # TypeScript interfaces
│   │   ├── App.tsx              # Root with state + handlers
│   │   ├── main.tsx             # Router + providers entry
│   │   ├── index.css            # Design system variables
│   │   └── App.css              # Component styles
│   └── package.json
│
├── backend/                     # Express + TypeScript
│   ├── src/
│   │   ├── server.ts            # Express app, CORS, port 5000
│   │   └── routes.ts            # REST endpoints + in-memory DB
│   └── package.json
│
└── docs/
    └── data-flow.md             # This file
```

---

*Generated by REMS Antigravity AI — Douala, Cameroun 🇨🇲*
