
# 🏛️ MahitiSetu (माहितीसेतू)
### Centralized Web-Based Government Fund Allocation, Public Project Transparency & Citizen Grievance Portal

> **"Bridging Citizens and Public Governance through Open Data, Financial Transparency, and Real-Time Administrative Accountability."**

---

## 🌟 Executive Overview & Problem Solved

Government funds are allocated across various departments (Public Works, Irrigation, Health, Education, Municipal Corporations) for implementing critical infrastructure and public development projects. However, citizens historically encounter serious challenges:
- **Opacity in Project & Financial Records:** Lack of digital access to approved budgets, sanction orders, contractor names, milestone deadlines, and actual expenditures.
- **Verification Bottlenecks:** No streamlined mechanism for local citizens to verify whether on-ground work matches official records.
- **Absence of Grievance Redressal:** Inability to report incomplete, delayed, or substandard work with verifiable geo-tagged photos and documents.
- **Lack of Tracking & Administrative Follow-up:** Complaints get lost in bureaucratic silos without public status tracking or resolution audits.

**MahitiSetu** solves this by establishing a secure, scalable, and transparent platform that:
1. **Digitizes Project Data:** Publishes sanction order copies, contractor licenses, budgets vs actual spend, and milestone timelines.
2. **Citizen Discrepancy Reporting:** Empowers citizens to report substandard or ghost works by uploading geo-tagged photo and video evidence directly to **Cloudinary**.
3. **Public Grievance Tracking:** Generates a unique, tamper-proof **Tracking ID** for every complaint, allowing anyone to monitor site inspections, lab test results, and corrective actions without mandatory sign-ins.
4. **Administrative Accountability:** Integrates an official inspection workflow with automated audit logs, ensuring department officers investigate and resolve discrepancies within designated timelines.

---

## 🛠️ Complete Technology Stack

| Layer | Technology | Purpose in MahitiSetu |
| :--- | :--- | :--- |
| **Frontend** | **HTML5, CSS3, JavaScript (ES6+), React.js (Vite)** | Responsive citizen portal, searchable project directory, interactive financial dashboard, and officer console |
| **Backend** | **Node.js, Express.js** | RESTful API architecture, role-based access control (RBAC), and serverless execution for Vercel |
| **Database** | **MongoDB Atlas** | Cloud NoSQL database storing projects, departments, fund allocations, citizen grievances, and audit trails |
| **Version Control** | **Git & GitHub** | Collaborative source control, branch protection, and CI/CD pipelines (`.github/workflows/ci.yml`) |
| **API Testing** | **Postman** | Comprehensive API collection and environment tests (`postman/MahitiSetu.postman_collection.json`) |
| **Document & Media Storage**| **Cloudinary** | Secure cloud storage for citizen photo evidence, inspection photos, and PDF sanction/tender orders |
| **Package Manager** | **Node Package Manager (npm)** | Dependency management across root, frontend, and backend packages |
| **Deployment Platform**| **Vercel** | Serverless backend API functions (`@vercel/node`) and high-performance React SPA hosting |

---

## 📁 Repository Directory Structure

```text
MahitiSetu/
├── .github/
│   └── workflows/
│       └── ci.yml                         # Continuous Integration build and validation pipeline
├── backend/                               # Node.js & Express.js REST API
│   ├── api/
│   │   └── index.js                      # Vercel serverless function entrypoint
│   ├── config/
│   │   ├── db.js                         # MongoDB Atlas Mongoose connection with caching
│   │   └── cloudinary.js                 # Cloudinary SDK & Multer Cloudinary storage engine
│   ├── controllers/
│   │   ├── authController.js             # Citizen & official registration/login/profile
│   │   ├── projectController.js          # Project CRUD, filters, milestones & document uploads
│   │   ├── complaintController.js        # Grievance filing, tracking ID generator & status updates
│   │   ├── fundController.js             # Budget release records & financial audit logs
│   │   └── analyticsController.js        # High-level transparency statistics & metrics
│   ├── middleware/
│   │   ├── authMiddleware.js             # JWT verification & RBAC authorization
│   │   ├── uploadMiddleware.js           # Multer middleware for images and PDF documents
│   │   ├── errorMiddleware.js            # Centralized 404 & global error handler
│   │   └── validateMiddleware.js         # express-validator request sanitation
│   ├── models/
│   │   ├── User.js                       # Citizen, Department Official, Auditor, Admin
│   │   ├── Department.js                 # Government Department (PWD, Water, Health, etc.)
│   │   ├── Project.js                    # Sanctioned public work with budget & milestones
│   │   ├── Complaint.js                  # Citizen grievance with Cloudinary evidence & geo-pins
│   │   ├── FundAllocation.js             # Financial releases, fiscal year, installments
│   │   └── AuditLog.js                   # Administrative action & accountability trail
│   ├── routes/
│   │   ├── authRoutes.js                 # /api/auth/* endpoints
│   │   ├── projectRoutes.js              # /api/projects/* endpoints
│   │   ├── complaintRoutes.js            # /api/complaints/* endpoints
│   │   ├── fundRoutes.js                 # /api/funds/* endpoints
│   │   └── analyticsRoutes.js            # /api/analytics/* endpoints
│   ├── utils/
│   │   ├── generateToken.js              # JWT generator helper
│   │   └── apiResponse.js                # Unified JSON response formatter
│   ├── .env.example                      # Backend environment variable template
│   ├── package.json                      # Backend dependencies & npm scripts
│   ├── server.js                         # Standalone Express server for local development
│   └── vercel.json                       # Vercel serverless routing configuration for backend
├── frontend/                              # React.js Single Page Application (Vite)
│   ├── public/
│   │   └── vite.svg                      # Portal favicon and branding
│   ├── src/
│   │   ├── assets/                       # Static media assets and icons
│   │   ├── components/
│   │   │   └── common/
│   │   │       ├── Navbar.jsx            # Sticky navigation bar with role detection
│   │   │       ├── Footer.jsx            # Citizen helpdesk & RTI compliance footer
│   │   │       ├── StatCard.jsx          # Reusable key performance indicator metric card
│   │   │       └── Badge.jsx             # Color-coded status badge (Approved, In Progress, etc.)
│   │   ├── context/
│   │   │   └── AuthContext.jsx           # Global user authentication state provider
│   │   ├── pages/
│   │   │   ├── Home.jsx                  # Public landing, search bar & featured projects
│   │   │   ├── Projects.jsx              # Searchable, filterable public works registry
│   │   │   ├── ProjectDetail.jsx         # Sanction order details, contractor info & milestones
│   │   │   ├── FileComplaint.jsx         # Citizen grievance filing with Cloudinary uploads & GPS
│   │   │   ├── TrackComplaint.jsx        # Public grievance tracking by unique Tracking ID
│   │   │   ├── TransparencyDashboard.jsx # Financial audit overview & department charts
│   │   │   ├── Login.jsx                 # Official, auditor, and citizen sign-in
│   │   │   ├── Register.jsx              # Citizen registration page
│   │   │   └── admin/
│   │   │       └── AdminDashboard.jsx    # Department officer inspection & resolution console
│   │   ├── services/
│   │   │   ├── api.js                    # Axios instance with JWT interceptors
│   │   │   ├── authService.js            # Authentication API calls
│   │   │   ├── projectService.js         # Project retrieval & document upload calls
│   │   │   ├── complaintService.js       # Grievance filing & tracking API calls
│   │   │   └── fundService.js            # Fund audit & transparency stats calls
│   │   ├── App.jsx                       # React Router configuration & route protection
│   │   ├── index.css                     # Design tokens, variables & responsive styling
│   │   └── main.jsx                      # React application entrypoint
│   ├── .env.example                      # Frontend environment variable template
│   ├── index.html                        # HTML5 document with Google Fonts & metadata
│   ├── package.json                      # Frontend dependencies & npm scripts
│   ├── vercel.json                       # Vercel SPA client-side rewrite rules
│   └── vite.config.js                    # Vite bundler & backend proxy configuration
├── postman/
│   ├── MahitiSetu.postman_collection.json # Complete API collection with tests & requests
│   └── MahitiSetu.postman_environment.json# Local & production environment variables
├── .gitignore                             # Ignored dependencies, logs, and secrets
├── package.json                           # Root workspace orchestrator for npm
└── README.md                              # Complete architecture, setup & deployment guide
```

---

## ⚡ Step-by-Step Installation & Local Setup

### 1. Prerequisites
- **Node.js** (v18.x, v20.x, or v22+)
- **npm** (v9+ or v10+)
- **Git**
- A free **MongoDB Atlas** cluster
- A free **Cloudinary** account

### 2. Clone the Repository
```bash
git clone https://github.com/your-username/MahitiSetu.git
cd MahitiSetu
```

### 3. Install All Dependencies via npm
You can install dependencies across both frontend and backend using the root command:
```bash
npm run install:all
```
*Or manually:*
```bash
cd backend && npm install
cd ../frontend && npm install
cd ..
```

---

## 🔑 Environment Configuration

### Backend Configuration (`backend/.env`)
Create a file named `.env` in the `backend/` folder:
```env
PORT=5000
NODE_ENV=development

# MongoDB Atlas Connection String
MONGO_URI=mongodb+srv://<username>:<password>@cluster0.mongodb.net/mahitsetu?retryWrites=true&w=majority

# JWT Authentication
JWT_SECRET=super_secure_jwt_secret_key_at_least_32_characters_long
JWT_EXPIRE=7d

# Cloudinary Storage (For Photos, Evidence, and PDF Documents)
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret

# Client Application URL (For CORS protection)
CLIENT_URL=http://localhost:5173
```

### Frontend Configuration (`frontend/.env`)
Create a file named `.env` in the `frontend/` folder:
```env
# In local development Vite proxies /api to http://localhost:5000
VITE_API_BASE_URL=/api

# For production on Vercel:
# VITE_API_BASE_URL=https://your-backend-service.vercel.app/api
```

---

## 🚀 Running the Platform Locally

### Start the Backend Server
```bash
cd backend
npm run dev
```
The backend starts at `http://localhost:5000` with the health check available at `http://localhost:5000/api/health`.

### Start the Frontend Application
In a separate terminal:
```bash
cd frontend
npm run dev
```
The React frontend starts at `http://localhost:5173`.

---

## 🧪 API Testing with Postman

MahitiSetu comes with a pre-configured **Postman Collection** and **Environment**:
1. Open **Postman**.
2. Click **Import** (top left).
3. Select both files:
   - `postman/MahitiSetu.postman_collection.json`
   - `postman/MahitiSetu.postman_environment.json`
4. Set the active environment to **MahitiSetu Environment (Local & Production)**.
5. Key test endpoints included:
   - `GET /api/health` - Service health status
   - `POST /api/auth/register` - Create citizen/official accounts
   - `POST /api/auth/login` - Auto-saves `authToken` to environment
   - `GET /api/projects` - Filter by district, department, and status
   - `POST /api/complaints` - Multipart form upload for photos to Cloudinary
   - `GET /api/complaints/track/:trackingId` - Public grievance audit lookup
   - `PUT /api/complaints/:id/status` - Officer inspection findings & resolution
   - `GET /api/analytics/transparency` - High-level financial audit data

---

## ☁️ Deployment Guide to Vercel

Both the frontend and backend are pre-configured with dedicated `vercel.json` configurations.

### Option A: Deploying Backend as Serverless Functions on Vercel
1. In the Vercel dashboard, click **Add New Project** and select your repository.
2. Set the **Root Directory** to `backend`.
3. Add the following **Environment Variables** in Vercel:
   - `MONGO_URI`
   - `JWT_SECRET`
   - `CLOUDINARY_CLOUD_NAME`
   - `CLOUDINARY_API_KEY`
   - `CLOUDINARY_API_SECRET`
   - `CLIENT_URL` (your frontend Vercel URL)
4. Deploy! Vercel will build `api/index.js` using `@vercel/node`.

### Option B: Deploying Frontend on Vercel
1. In Vercel, click **Add New Project** and select your repository.
2. Set the **Root Directory** to `frontend`.
3. Framework Preset: **Vite**.
4. Set the **Environment Variable**:
   - `VITE_API_BASE_URL` = `https://<your-backend-project>.vercel.app/api`
5. The included `frontend/vercel.json` handles Single Page Application (SPA) routing rewrites to avoid 404s on page refresh.
6. Deploy!

---

## 🛡️ Administrative Accountability & Data Models

### 1. Public Projects (`Project.js`)
- Records sanction order number, sanctioning authority, approving department, awarded contractor name and license number.
- Tracks approved budget vs disbursed funds vs physical milestone progress.
- Hosts digital PDF tenders and timestamped site inspection photos via Cloudinary.

### 2. Citizen Grievances (`Complaint.js`)
- Generates tamper-proof unique tracking IDs (e.g. `MS-2026-X8K92`).
- Accepts geo-coordinates (latitude/longitude) and landmark pins.
- Accepts photographic/video proof of substandard materials, ghost work, or unapproved delays.
- Allows citizens to report **anonymously** to prevent intimidation.

### 3. Accountability Trail (`AuditLog.js`)
- Logs every modification made to project budgets, milestones, and grievance investigations with timestamps and administrative officer IDs.

---

## 📜 License & Compliance

MahitiSetu is developed in alignment with open government data principles and the **Right to Information (RTI)** framework to encourage civic participation and public integrity.

=======
# MahitiSetu

