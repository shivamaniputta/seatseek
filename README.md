# 🚆 SeatSeek — Train Crowd Density Monitoring & Intelligence Platform

[![React 19](https://img.shields.io/badge/Frontend-React%2019%20%2B%20Vite-61dafb?style=for-the-badge&logo=react)](https://react.dev)
[![Node.js v18+](https://img.shields.io/badge/Backend-Node.js%20v18%2B%20%2F%20Express-339933?style=for-the-badge&logo=node.js)](https://nodejs.org)
[![Supabase Realtime](https://img.shields.io/badge/Database-Supabase%20%2B%20PostgreSQL%20Realtime-3ecf8e?style=for-the-badge&logo=supabase)](https://supabase.com)
[![License: ISC](https://img.shields.io/badge/License-ISC-blue.svg?style=for-the-badge)](https://opensource.org/licenses/ISC)
[![Design-Aesthetic](https://img.shields.io/badge/Design-Futuristic%20Dark%20%2F%20Glassmorphism-A352FC?style=for-the-badge)](https://tailwindcss.com)

**SeatSeek** is a production-ready Train Crowd Density Monitoring & Railway Intelligence System designed to optimize passenger boarding, streamline ticket auditing, and coordinate rapid emergency security response's. 

Leveraging real-time train telemetry, tiered web scraping, physical/simulated IoT sensor data, and modern glassmorphic web visualization, SeatSeek represents the future of railway passenger flow optimization and safety.

---

## 🗺️ System Architecture

SeatSeek is architected was a highly decoupled full-stack platform optimized for real-time telemetry processing, rapid in-memory caching, and premium high-fidelity frontends.

```mermaid
graph TD
    %% Frontend Components
    subgraph Client [React + Vite + Tailwind CSS]
        UI[Public Page: Home & Search]
        TD[Train Live Status Dashboard]
        TC[Admin: Ticket Collector Dashboard]
        RPF[Admin: Security RPF Dashboard]
    end

    %% Backend Components
    subgraph Server [Express.js Backend Node]
        API_R[Express Router /api]
        Cache[Node-Cache In-Memory Layer]
        
        subgraph Services [Data Orchestration Services]
            TS[Train Service]
            RS[Railway Scraper Service]
            API_S[RapidAPI Service]
            BSS[Between-Stations Service]
        end
    end

    %% External Data & Database
    subgraph External [External Providers & Hardware]
        RA[RapidAPI Indian Railways]
        ER[eRail.in Scraper]
        RY[RailYatri.in Scraper]
        IoT[IoT Sensors / ESP32 modules]
    end

    subgraph DB [Database Layer]
        Supa[Supabase PostgreSQL]
        RT[Supabase Realtime WebSockets]
    end

    %% Connections
    Client <-->|Axios / REST| API_R
    API_R <--> TS
    TS <-->|Local Cache Lookup| Cache
    TS <--> API_S
    TS <--> RS
    TS <--> BSS
    TS <--> Supa
    Supa <--> RT
    
    API_S <--> RA
    RS <--> ER
    BSS <--> ER & RY
    IoT -->|REST Post Logs| Supa
    RT -.->|Websocket Sync| RPF & TC
```

---

## ✨ Key Features

### 🟢 1. Passenger Portal (Smart Boarding)
*   **Station Auto-Complete**: Instant search filters Indian Railway station codes (e.g., NDLS, HWH, SC, BZA).
*   **Live Status Tracking**: Dynamic visual timeline detailing scheduled arrivals, actual departures, delay rates, and platform assignments.
*   **Coach-wise Crowd Density**: Glowing horizontal coach maps representing real-time occupancy:
    *   🟢 **Low Density**: < 50% capacity (Comfortable boarding).
    *   🟡 **Medium Density**: 50% to 85% capacity (Moderate congestion).
    *   🔴 **High/Critical Density**: > 85% capacity (Pulsing alerts for heavy crowding).

### 🔵 2. Ticket Collector (TC) Dashboard
*   **Prioritized Action Queue**: Dynamically lists and prioritizes coaches based on overcrowding urgency.
*   **Interactive Capacity Analytics**: Donut charts detailing precise passenger occupancy versus seat limits.
*   **Seat Audits & Check-ins**: Log inspect events directly from the interface, recording inspection timestamps.

### 🔴 3. Railway Protection Force (RPF) Security Panel
*   **Critical Emergency Banners**: Top-level glowing alert banners triggered by severe overcrowding or emergency status.
*   **Security Metrics Grid**: Track vital safety KPIs (e.g., Active Critical Coaches, Security Dispatches, Active Alerts).
*   **Direct Command Dispatch**: Secure modal to deploy platform security teams, notify next-station operations, and alert the onboard TC.

### ⚙️ 4. Data Reliability & Caching Engine
*   **Tiered Fallback Pipeline**: Fallback strategy from RapidAPI IRCTC endpoints ➔ `erail.in` public scrapers ➔ `railyatri.in` cheerio scrapers ➔ dynamic mock simulations.
*   **Aggressive In-Memory Caching**: Powered by `node-cache` (60-second TTL for live train status, 24-hour TTL for train routes/schedules) to protect API rate-limits and optimize server performance.

---

## 💻 Technology Stack

### Frontend Client
*   **React 19 (Vite)**: Component-driven UI architecture with rapid build performance.
*   **Tailwind CSS**: Glassmorphic dark styling, custom futuristic neon utility tokens, and layout systems.
*   **Framer Motion**: Smooth micro-animations, slide-overs, and route transitions.
*   **Recharts**: High-fidelity dashboard data visualizations and donut chart assets.
*   **Lucide React**: Clean, modern icons.

### Backend Server
*   **Node.js & Express**: High-speed, non-blocking asynchronous REST API routing and hardware ingestion.
*   **Node-Cache**: High-speed caching middleware.
*   **Cheerio & Axios**: Advanced scraping and parsing mechanics.
*   **UserAgent Rotator**: Dynamic headers to bypass bot prevention on fallback channels.

---

## 🗄️ Database & Telemetry Integration

SeatSeek is built to ingest real physical IoT telemetry (such as infrared door counters or camera-based head-counters via ESP32 modules).

### Database Schema (Supabase PostgreSQL)
```sql
-- 1. Trains Table: Stores static metadata for running trains
CREATE TABLE IF NOT EXISTS trains (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    train_no VARCHAR(10) UNIQUE NOT NULL,
    name VARCHAR(255) NOT NULL,
    type VARCHAR(50),
    origin_code VARCHAR(10),
    destination_code VARCHAR(10),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 2. Coach Density Table: Holds current crowd metrics for live dashboards
CREATE TABLE IF NOT EXISTS coach_density (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    train_no VARCHAR(10) REFERENCES trains(train_no),
    coach_id VARCHAR(10) NOT NULL,
    density_level VARCHAR(20) CHECK (density_level IN ('Low', 'Medium', 'High')),
    passenger_count INTEGER DEFAULT 0,
    last_updated TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 3. Sensor Logs Table: Ingests raw entry/exit data from physical IoT hardware
CREATE TABLE IF NOT EXISTS sensor_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    device_id VARCHAR(50) NOT NULL,
    train_no VARCHAR(10),
    coach_id VARCHAR(10),
    entry_count INTEGER DEFAULT 0,
    exit_count INTEGER DEFAULT 0,
    recorded_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 4. Enable Realtime Syncing
ALTER PUBLICATION supabase_realtime ADD TABLE coach_density;
```

---

## 📂 Project Structure

```text
seatseek/
├── client/                     # React frontend (Vite)
│   ├── src/
│   │   ├── admin/              # TC & RPF Portal interfaces
│   │   ├── components/         # Core & Simulation components
│   │   │   └── simulation/     # Coach visualizers, density panels
│   │   ├── context/            # React Context stores
│   │   ├── pages/              # Public views (Home, Train Details, About)
│   │   ├── services/           # API and Axios client integrations
│   │   ├── App.jsx             # Main router assembly
│   │   └── index.css           # Global futuristic tailwind configuration
│   └── package.json
│
├── server/                     # Express Backend
│   ├── routes/                 # Train, Density, Route & Search API routes
│   ├── controllers/            # Train intelligence & scraper managers
│   ├── services/               # RapidAPI & Scraper integrations
│   ├── database/               # Supabase connection clients
│   ├── cache/                  # Node-cache manager implementation
│   ├── app.js                  # Express setup and middleware orchestrator
│   └── package.json
│
├── docs/                       # Technical & Architectural guides
│   ├── complete_workflow_guide.md
│   ├── api_docs.md
│   ├── supabase_setup.md
│   └── deployment_guide.md
│
└── supabase_schema.sql         # Production database setup script
```

---

## ⚡ Quick Start

### Prerequisites
*   [Node.js](https://nodejs.org/) (v18.0.0 or higher)
*   A [Supabase](https://supabase.com/) account & database project

### 1. Repository Setup & Environment

Create environmental files in client and server directories:

#### Backend Configuration
Navigate to `server/` and create `.env`:
```env
PORT=5000
RAPIDAPI_KEYS=your_rapidapi_keys_separated_by_commas
RAPIDAPI_HOST=indian-railway-irctc.p.rapidapi.com
NODE_ENV=development
SUPABASE_URL=your_supabase_project_url
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key
```

#### Frontend Configuration
Navigate to `client/` and create `.env`:
```env
VITE_API_URL=http://localhost:5000
```

---

### 2. Booting Up the Application

You can run both the client and server concurrently from the root directory.

#### Step A: Install Dependencies
```bash
# Installs dependencies for both client and server
npm run install-all
```

#### Step B: Start Development Servers
```bash
# Starts both backend (localhost:5000) and frontend (localhost:5173) concurrently
npm run dev
```

---

## 📚 Technical Documentation & Guides

For deep-dive developer specifications, check the markdown manuals inside the `docs/` folder:
*   📖 **[Complete System Architecture & Detailed Workflows](docs/complete_workflow_guide.md)**
*   🔌 **[API Endpoint Specifications](docs/api_docs.md)**
*   💾 **[Supabase Project Config](docs/supabase_setup.md)**
*   ☁️ **[Deployment Guidelines](docs/deployment_guide.md)**

---

## 🔮 Future Roadmap

*   📡 **ESP32 Wi-Fi Triangulation**: Direct passenger head-counting inside coaches by monitoring active Wi-Fi handshake frequencies.
*   🧠 **Predictive AI Modeling**: Neural Network predictions anticipating boarding density based on calendar season, route delays, and ticket booking trends.
*   🔄 **WebSocket Live Navigation**: Continuous coordinate updating to transition the route timeline into a real-time moving vector map.

---

<div align="center">
  <h3>Built with ❤️ by Team Orbit and Hustlers.</h3>
</div>
