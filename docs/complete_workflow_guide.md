# 🚆 SeatSeek - Complete System Architecture & Workflow Walkthrough

Welcome to the comprehensive technical and operational blueprint of the **SeatSeek Train Intelligence Platform**. SeatSeek is a futuristic railway crowd intelligence system designed to optimize passenger boarding, streamline ticket auditing, and coordinate rapid emergency responses.

This guide details the system architecture, database schema, data pipelines, and role-based workflows (for Passengers, Ticket Collectors, and the Railway Protection Force) that power SeatSeek.

---

## 🗺️ System Architecture Overview

SeatSeek is built on a modern, decoupled **full-stack architecture** optimized for real-time telemetry processing, rapid caching, and high-fidelity rendering.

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

## 🛠️ Tech Stack & Key Components

### 1. High-Fidelity Frontend
*   **React (Vite)**: Selected for lightning-fast build cycles, low overhead, and component-based structure.
*   **TailwindCSS**: Powers the dark, futuristic theme with modular, highly customizable utility styles.
*   **Framer Motion**: Enables smooth micro-animations, slide-ins, layout transitions, and the floating navigation panels.
*   **Recharts**: Powers the admin donut charts representing real-time coach capacity.

### 2. Scalable Backend
*   **Node.js & Express**: Provides a robust, non-blocking asynchronous environment for routing, scraping, and telemetry ingestion.
*   **Node-Cache**: Implements aggressive in-memory caching strategies (60-second live status cache, 24-hour route schedule cache) to protect third-party rate limits and speed up client loading.
*   **UserAgent Rotator**: Uses random desktop user agents to bypass security limits while fetching public timelines.

### 3. Database & Telemetry Layer
*   **Supabase (PostgreSQL)**: Serves as the central repository storing train routes, sensor telemetry, and admin logs.
*   **Supabase Realtime (WebSockets)**: Provides instantaneous sync for alerts and coach-wise density updates across the TC and RPF portals.

---

## 🗄️ Database Schema & Telemetry Integration

SeatSeek is architected to support **IoT hardware ingestion**. The system is ready to interface with ESP32-based IR/infrared beam sensors or overhead camera counters installed above coach doors.

```sql
-- 1. Trains Table: Stores static metadata for running trains
CREATE TABLE trains (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    train_no VARCHAR(10) UNIQUE NOT NULL,
    name VARCHAR(255) NOT NULL,
    type VARCHAR(50),
    origin_code VARCHAR(10),
    destination_code VARCHAR(10),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 2. Coach Density Table: Holds current crowd metrics for live dashboards
CREATE TABLE coach_density (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    train_no VARCHAR(10) REFERENCES trains(train_no),
    coach_id VARCHAR(10) NOT NULL,
    density_level VARCHAR(20) CHECK (density_level IN ('Low', 'Medium', 'High')),
    passenger_count INTEGER DEFAULT 0,
    last_updated TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 3. Sensor Logs Table: Ingests raw data from physical IoT hardware (e.g. ESP32 modules)
CREATE TABLE sensor_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    device_id VARCHAR(50) NOT NULL,
    train_no VARCHAR(10),
    coach_id VARCHAR(10),
    entry_count INTEGER DEFAULT 0,
    exit_count INTEGER DEFAULT 0,
    recorded_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);
```

### 📡 The IoT Crowd Estimation Algorithm
1. **Raw Sensor Log Ingestion**: Physical ESP32 sensors send entry and exit counters via HTTPS `POST` requests to `/api/sensor-logs` (logged in `sensor_logs`).
2. **Passenger Count Calculation**:
   $$\text{Current Passengers} = \text{Initial Count} + \sum \text{entry\_count} - \sum \text{exit\_count}$$
3. **Density Rating Assignment**: 
   *   **Low**: $< 50\%$ seating capacity.
   *   **Medium**: $50\% \text{ to } 85\%$ capacity.
   *   **High (Overcrowded)**: $> 85\%$ capacity.
4. **WebSocket Propagation**: The computed ratings are written to `coach_density` which triggers an immediate real-time broadcast to the frontends.

---

## 🔄 Core Web Scraping & API Pipeline

To maintain high data reliability without exceeding commercial API quotas, SeatSeek employs a tiered **Data Fetching Pipeline**:

```mermaid
flowchart TD
    Start([Request Live Train Status]) --> CacheCheck{Is data in Local Cache?}
    
    CacheCheck -- Yes --> ReturnCache[Serve cached running status]
    CacheCheck -- No --> API_Try{Attempt RapidAPI Request}
    
    API_Try -- Success --> SaveCache[Save to Cache - 60s] --> ReturnLive[Serve Live Status]
    
    API_Try -- Rate Limit / Fail --> ScraperTry{Fallback to erail.in / railyatri.in Scrapers}
    
    ScraperTry -- Success --> ScraperParse[Parse Delimited Payload / Cheerio HTML] --> SaveCacheScraper[Save to Cache] --> ReturnScraped[Serve Status with Scraper Badge]
    
    ScraperTry -- Fail --> MockTry[Fallback to Mock Train Timeline] --> ReturnMock[Serve Mock Data]
```

### 🛡️ Web Scraper Specifications:
*   **Primary Source**: `erail.in` public endpoints using tilde-delimited payloads (e.g. `STATION_CODE~STATION_NAME~ARR_TIME~DEP_TIME~DISTANCE~DAY~^`).
*   **Secondary Source**: `railyatri.in` page scraping, leveraging a cheerio selector targeting `#__NEXT_DATA__` to extract pre-rendered Next.js page JSON states.
*   **Resiliency**: Multi-source automatic routing and a robust exponential backoff handler (`fetchWithRetry`) to manage network hiccups.

---

## 🚶‍♂️ Role-Based Dashboards & Operational Workflows

SeatSeek is partitioned into three distinct user workspaces. Below is a comprehensive workflow analysis of each role.

---

### 🟢 Workflow A: The Passenger Portal (Smart Boarding)

#### Objective:
Empowers everyday train passengers to plan their boarding strategies by checking train running schedules and locating less congested coaches.

```mermaid
sequenceDiagram
    autonumber
    actor Passenger as passenger
    participant App as Public Home & Search Page
    participant Server as SeatSeek Backend Server
    participant DB as Supabase / API Providers

    Passenger ->> App: Inputs Train Number or Stations (e.g. 17406)
    App ->> Server: GET /api/search/17406 & GET /api/density/17406
    Server ->> DB: Fetch timeline & compute crowd telemetry
    DB -->> Server: Return train live route and density matrix
    Server -->> App: Return unified JSON status
    App ->> App: Render Futuristic Train UI with Coach Occupancy
    Passenger ->> App: Scrolls through 3D-styled visual coaches
    App ->> Passenger: Displays Tooltips ("D1: Low Crowd", "D3: Critical - 112% Occupancy")
    Passenger ->> App: Reviews Journey Timeline
    App ->> Passenger: Visualizes Active Train Icon moving along glowing station rail
```

#### Detailed Operations:
1.  **Station Auto-Complete**: The search page pre-fetches the unique station index (`mockData` + Supabase list) so users get instantaneous matching for Indian Railway codes (e.g. SC, BZA, WL).
2.  **Live Status Query**: When a train is selected, the server compiles the train's timeline (including scheduled arrival, departure, delay calculations, and platforms).
3.  **Smart Coach Selector**: Coaches are animated horizontally. Low density is marked in glowing green, medium in yellow, and high/overcrowded in pulsing red. The passenger can immediately walk to the platform section where the lower-density coaches (e.g., "D1") are expected to align, reducing platform bottlenecks.

---

### 🔵 Workflow B: The Ticket Collector (TC) Portal (Auditing & Crowd Management)

#### Objective:
Provides on-board Ticket Collectors with a prioritized workspace to perform seat audits, check tickets, and manage coach densities.

```mermaid
sequenceDiagram
    autonumber
    actor TC as Ticket Collector
    participant App as TC Dashboard
    participant DB as Supabase DB (Real-time)

    TC ->> App: Authenticates into TC Portal
    App ->> DB: Connects to realtime WebSocket subscriptions
    DB -->> App: Stream train density and TC operational queue
    App ->> App: Sort coaches automatically by Urgency Level
    Note over App: Critical Coaches (Density >= 100%) placed at TOP of list
    TC ->> App: Selects Critical Coach "B3" (112% Density)
    App ->> TC: Renders Donut Chart + Operational Directive ("Dispatch RPF immediately")
    TC ->> App: Walks to Coach B3, performs physical seat audits
    TC ->> App: Clicks "Log TC Inspection" button
    App ->> DB: Writes telemetry checkmark to sensor_logs / db
    DB -->> App: Updates dashboard status
```

#### Detailed Operations:
1.  **Urgency Sorting**: Rather than listing coaches sequentially, the dashboard sorts them dynamically using the formula:
    $$\text{Urgency} = f(\text{Density}, \text{Delay})$$
    Coaches exceeding $100\%$ capacity are highlighted at the top to prompt immediate action.
2.  **Telemetry Syncing**: The dashboard shows a "Telemetry Sync" field (e.g., "Updated 2 mins ago") indicating the last time the ESP32 sensors uploaded count data.
3.  **Operational Directives**: The system suggests actionable guidelines based on the coach type and density:
    *   *High Density in General Coach*: "Verify ticket clusters at next junction."
    *   *Critical Overcrowding in AC Sleeper*: "Alert RPF team to clear non-reserved passengers."

---

### 🔴 Workflow C: The Railway Protection Force (RPF) Portal (Security & Alerts)

#### Objective:
Manages safety on the train network. Coordinates security response teams when overcrowding, suspicious activities, or emergencies occur.

```mermaid
sequenceDiagram
    autonumber
    actor RPF as RPF Officer
    participant App as RPF Security Panel
    participant Server as SeatSeek Backend Server
    participant DB as Supabase Realtime DB

    DB -->> App: Stream Security Alert ALT-001 (Overcrowding in 17406 B3)
    App ->> App: Renders Critical Emergency Alert Banner with Red Glowing pulse
    RPF ->> App: Reviews details (Location: Approaching WL, Severity: Critical)
    RPF ->> App: Clicks "Dispatch Team"
    App ->> App: Renders Secure Dispatch Dialog Modal
    App ->> RPF: Prompts options: [x] Notify Station Team, [x] Alert TC, [x] Auto-log Incident
    RPF ->> App: Confirms Dispatch Command
    App ->> Server: POST /api/admin/rpf/dispatch
    Server ->> DB: Update Alert status to "Dispatched" & alert local teams
    Server -->> App: Return Dispatch Confirmation
    App ->> RPF: Displays green checkmark animation ("RPF Team Dispatched to WL!")
    Note over RPF, App: On-site security clears bottleneck at WL Station
    RPF ->> App: Clicks "Resolve Alert"
    App ->> DB: Update status to "Resolved"
    App ->> App: Slide alert banner out of view
```

#### Detailed Operations:
1.  **Critical Alert Banners**: Any emergency triggers a top-level banner with a dedicated red indicator bar, complete with the alert ID (e.g. `ALT-001`) and location description.
2.  **Safety Metrics Grid**: The top dashboard presents five network-wide indicators: *Critical Coaches, High-Density Zones, Delayed Trains, Monitored Trains*, and *Alerts Resolved*.
3.  **Cross-Functional Warnings**: The dispatch action simultaneously logs the incident, sends an push alert to the next station's platform security team, and pushes a notification to the onboard TC's mobile terminal, creating a closed-loop security response.

---

## 🔮 Roadmap: Future Scalability

*   **ESP32 Wi-Fi Triangulation**: Track coach passenger numbers by counting unique MAC addresses actively looking for Wi-Fi handshakes inside the cabin.
*   **AI Density Predictor**: Predict coach occupancy levels hours before departure using historical day-of-week, seasonal, and holiday travel models.
*   **WebSockets for Live Map Tracking**: Smoothly transition the current REST-based poll mechanism (every 30 seconds) into a persistent WebSocket pipeline for immediate GPS coordinates streaming.
