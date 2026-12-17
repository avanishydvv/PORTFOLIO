import type { ProjectRecord } from "@/types/project";

/**
 * Structured project records prepared for future database persistence and admin CRUD.
 */
export const PROJECT_RECORDS: readonly ProjectRecord[] = [
  {
    id: "proj-jeevan-plus",
    slug: "jeevan-plus",
    order: 1,
    featured: true,
    visible: true,
    index: "01",
    title: "Jeevan Plus",
    fullTitle: "AI Organ Donation Management Platform",
    category: "Healthcare · Organ Donation Coordination",
    statusLabel: "Live Demo Available",
    visualMotif: "organ-grid",
    shortDescription:
      "An organ donation management platform designed to support organ donation workflows and improve coordination through a technology-driven system.",
    overview:
      "Jeevan Plus is an organ donation management platform focused strictly on organ donation registration, recipient coordination, and structured clinical report support. It is built to organize donor-recipient information clearly and reduce manual coordination friction.",
    problemStatement:
      "Organ donation coordination involves time-sensitive verification across donor profiles, recipient eligibility records, and unstructured medical reports. Fragmented records and slow manual comparison can delay critical coordination steps.",
    solution:
      "The platform combines a React frontend with a Node.js/Express API, MongoDB persistence, and a Python FastAPI microservice that handles report extraction and generates transparent, rule-based matching explanations rather than opaque scores.",
    solutionDecisions: [
      "Separated the primary web API (Node.js/Express + MongoDB) from document/matching utilities (Python FastAPI) so report processing stays modular.",
      "Implemented a deterministic rule-based matching engine to explain compatibility factors transparently without claiming a trained machine-learning model.",
      "Built dedicated client-side views with React and Vite, deployed on Vercel for accessible demonstration.",
    ],
    frontHighlights: ["React", "Node.js / Express", "MongoDB", "FastAPI"],
    backFeatures: [
      "Organ donation workflow and donor-recipient coordination",
      "Rule-based compatibility matching explanations",
      "Python FastAPI microservice for medical report extraction",
      "Node.js/Express API backed by MongoDB storage",
    ],
    featureGroups: [
      {
        moduleName: "Organ Donation Coordination",
        items: [
          "Structured workflow focused exclusively on organ donation management and case coordination.",
          "Donor and recipient profile organization with compatibility criteria visibility.",
        ],
      },
      {
        moduleName: "Rule-Based Matching & Report Extraction",
        items: [
          "Deterministic, rule-based matching engine that surfaces clear reasoning behind compatibility checks.",
          "Python FastAPI microservice dedicated to medical report text extraction and explanation formatting.",
        ],
      },
      {
        moduleName: "Web Application & Persistence",
        items: [
          "Responsive React frontend deployed at jeevanplus.vercel.app.",
          "Node.js and Express backend service connected to MongoDB.",
        ],
      },
    ],
    currentStack: [
      { layer: "Frontend", technologies: ["React", "Vite"] },
      { layer: "Backend API", technologies: ["Node.js", "Express", "MongoDB"] },
      {
        layer: "Microservice & Matching",
        technologies: ["Python", "FastAPI", "Rule-Based Matching Engine"],
      },
    ],
    technicalAccuracyNote:
      "Matching relies on a deterministic rule-based engine rather than a trained ML model. Note: The GitHub repository is currently private, so implementation details reflect verified architecture context and the live Vercel deployment.",
    contextSpecs: [
      { label: "DOMAIN", value: "Organ Donation Management" },
      { label: "MATCHING ENGINE", value: "Rule-Based (Non-ML)" },
      { label: "ARCHITECTURE", value: "React + Node/Express + FastAPI + MongoDB" },
      { label: "DEPLOYMENT", value: "Live Frontend on Vercel" },
    ],
    learningAndContribution: [
      "Structured a multi-service web architecture separating React UI concerns, Express CRUD/API routes, and a Python FastAPI processing service.",
      "Designed transparent rule-based compatibility outputs so users can inspect why records match rather than relying on black-box claims.",
      "Practiced deploying and verifying a live frontend build on Vercel alongside structured data modeling in MongoDB.",
    ],
    githubUrl: "https://github.com/avanishydvv/JEEVAN-PLUS",
    liveDemoUrl: "https://jeevanplus.vercel.app/",
    thumbnailStem: "assets/projects/jeevan-plus/cover",
    expectedThumbnailPath: "public/assets/projects/jeevan-plus/cover.png",
    screenshotSlots: [
      {
        id: "jp-overview",
        caption: "Platform Overview & Organ Donation Workflow",
        expectedPath: "public/assets/projects/jeevan-plus/01-overview.png",
        assetStem: "assets/projects/jeevan-plus/01-overview",
      },
      {
        id: "jp-matching",
        caption: "Rule-Based Matching & Report Extraction View",
        expectedPath: "public/assets/projects/jeevan-plus/02-matching.png",
        assetStem: "assets/projects/jeevan-plus/02-matching",
      },
    ],
  },
  {
    id: "proj-time-arena",
    slug: "time-arena",
    order: 2,
    featured: true,
    visible: true,
    index: "02",
    title: "Time Arena",
    fullTitle: "Productivity, Focus & Community Platform",
    category: "Productivity · Client-Side Web App",
    statusLabel: "Live Demo Available",
    visualMotif: "focus-rings",
    shortDescription:
      "A productivity and focus platform combining focus timers, daily tasks, routines, community interaction, and productivity features.",
    overview:
      "Time Arena is a browser-based productivity and daily routine application that brings together focus timing, habit tracking, community interaction, and administrative moderation inside a responsive dual-theme React interface.",
    problemStatement:
      "Many learners and students split their focus timers, daily task checklists, and peer accountability across disconnected tools, making consistency harder to maintain.",
    solution:
      "Built an integrated React 18 single-page application using React Router DOM v6 and Tailwind CSS v4 that pairs personal focus tools (timer, routines, badges) with community spaces (Townhall, user chat, inbox, leaderboard) persisted locally in the browser.",
    solutionDecisions: [
      "Used browser LocalStorage as a self-contained mock backend so all interactive flows work immediately without cloud database dependencies.",
      "Implemented SHA-256 password hashing via the browser Web Crypto API and a 24-hour persistent session expiry for realistic client-side auth simulation.",
      "Added seamless Dark/Light theme persistence and a dedicated /admin route for user and completion oversight.",
    ],
    frontHighlights: ["React 18", "Vite", "Tailwind CSS v4", "Web Crypto API"],
    backFeatures: [
      "Focus timer, daily tasks, and routine tracking",
      "Public Townhall, user chat, inbox, and announcements",
      "Leaderboard, badges, and achievement progression",
      "Browser LocalStorage mock backend + SHA-256 Web Crypto auth",
    ],
    featureGroups: [
      {
        moduleName: "Focus & Routine Execution",
        items: [
          "Dedicated focus timer page paired with daily task and routine dashboards.",
          "Progress feedback through leaderboard rankings, badges, and user profiles.",
        ],
      },
      {
        moduleName: "Community & Communication",
        items: [
          "Public Townhall feed for community interaction alongside announcements and user feedback views.",
          "Inbox and personal messaging workflows simulated across local user accounts.",
        ],
      },
      {
        moduleName: "Client-Side Security & Administration",
        items: [
          "Passwords hashed client-side with Web Crypto API (SHA-256) with 24-hour session expiration.",
          "Dedicated Admin login and portal (/admin) to review registered users, task stats, and ban/unban states.",
        ],
      },
    ],
    currentStack: [
      {
        layer: "Frontend & Routing",
        technologies: ["React 18", "Vite", "React Router DOM v6"],
      },
      {
        layer: "Styling & Icons",
        technologies: ["Tailwind CSS v4", "Lucide React"],
      },
      {
        layer: "Browser Storage & Crypto",
        technologies: ["LocalStorage (Mock Backend)", "Web Crypto API (SHA-256)"],
      },
    ],
    technicalAccuracyNote:
      "The current application runs entirely in the browser using LocalStorage as a mock backend. It does not connect to a cloud database or production server.",
    contextSpecs: [
      { label: "DATA LAYER", value: "Browser LocalStorage (Mock)" },
      { label: "SECURITY DEMO", value: "Web Crypto API (SHA-256)" },
      { label: "UI FRAMEWORK", value: "React 18 + Tailwind CSS v4" },
      { label: "DEPLOYMENT", value: "Live on Vercel" },
    ],
    learningAndContribution: [
      "Practiced multi-page React routing with React Router DOM v6 across 12+ dedicated pages (Timer, Dashboard, Townhall, Inbox, Leaderboard, Admin).",
      "Implemented client-side state persistence, dual-theme switching, and Web Crypto SHA-256 hashing without external backend libraries.",
      "Built responsive mobile-first layouts in Tailwind CSS v4.",
    ],
    githubUrl: "https://github.com/avanishydvv/Time-Arenaa",
    liveDemoUrl: "https://timearenaa.vercel.app",
    thumbnailStem: "assets/projects/time-arena/cover",
    expectedThumbnailPath: "public/assets/projects/time-arena/cover.png",
    screenshotSlots: [
      {
        id: "ta-dashboard",
        caption: "Dashboard, Tasks & Daily Routines",
        expectedPath: "public/assets/projects/time-arena/01-dashboard.png",
        assetStem: "assets/projects/time-arena/01-dashboard",
      },
      {
        id: "ta-timer",
        caption: "Focus Timer & Productivity Session View",
        expectedPath: "public/assets/projects/time-arena/02-timer.png",
        assetStem: "assets/projects/time-arena/02-timer",
      },
      {
        id: "ta-community",
        caption: "Townhall, Leaderboard & Admin Portal",
        expectedPath: "public/assets/projects/time-arena/03-community.png",
        assetStem: "assets/projects/time-arena/03-community",
      },
    ],
  },
  {
    id: "proj-jeevan-setu",
    slug: "jeevan-setu",
    order: 3,
    featured: true,
    visible: true,
    index: "03",
    title: "JeevanSetu",
    fullTitle: "AI-Assisted Patient Case Taking & Clinical Documentation Platform",
    category: "MedTech · SIH 2026 Prototype",
    statusLabel: "Prototype · Not Deployed",
    visualMotif: "clinical-triage",
    shortDescription:
      "A healthcare-focused platform designed to streamline patient history collection and clinical documentation before doctor consultation.",
    overview:
      "JeevanSetu (SIH26047, Smart India Hackathon 2026 — Team NEXUS CREW) is a multi-role clinical pre-consultation prototype connecting a Patient Portal, Doctor Workstation, and Admin Console to organize structured patient history before the physician enters consultation.",
    problemStatement:
      "In high-volume outpatient departments (OPDs), clinicians spend significant consultation time collecting repetitive baseline history, sorting disorganized physical reports, and entering routine documentation manually.",
    solution:
      "Designed a three-portal React 19 + Vite 8 web prototype where patients complete guided case-taking and report uploads ahead of consultation, generating structured summaries and assistive red-flag signals for doctor review and verification.",
    solutionDecisions: [
      "Separated workflows into dedicated Patient, Doctor, and Admin role views using React Router v7 nested routes.",
      "Used Vanilla CSS design tokens instead of heavy UI frameworks to keep clinical layouts clean, readable, and theme-consistent.",
      "Modeled asynchronous clinical workflows cleanly via a LocalStorage mock service layer, keeping future FastAPI and PostgreSQL integration boundaries explicit.",
    ],
    frontHighlights: ["React 19", "Vite 8", "React Router v7", "Vanilla CSS"],
    backFeatures: [
      "Patient Portal: guided case taking, report upload & AYUSH assessment",
      "Doctor Workstation: priority queue, red-flag signals & verification",
      "Admin Console: user/case management, analytics & audit log simulation",
      "Client-side prototype (SIH26047 · Team NEXUS CREW)",
    ],
    featureGroups: [
      {
        moduleName: "Patient Portal",
        items: [
          "AI-guided case-taking interface for symptoms, duration, severity, and consent.",
          "Medical history, lifestyle factors, and AYUSH holistic assessment collection.",
          "Report upload interface with simulated OCR extraction and patient case summary review.",
        ],
      },
      {
        moduleName: "Doctor Workstation",
        items: [
          "Priority-ordered patient case queue (Critical, High, Medium, Routine).",
          "Clinical summary view with assistive red-flag indicators and longitudinal medical history.",
          "Clinician notes editor and explicit case verification workflow.",
        ],
      },
      {
        moduleName: "Admin Console",
        items: [
          "Patient and doctor account management with department and status controls.",
          "Case records monitoring, departmental analytics views, and role-based access matrix.",
          "Security audit log simulation for access traceability.",
        ],
      },
    ],
    currentStack: [
      {
        layer: "Current Prototype Frontend",
        technologies: ["React 19", "Vite 8", "React Router v7", "Vanilla CSS", "Lucide React"],
      },
      {
        layer: "Mock Data & Tooling",
        technologies: ["LocalStorage / Mock Service Architecture", "Oxlint"],
      },
    ],
    plannedStack: [
      {
        layer: "Planned Backend & Storage",
        technologies: ["Python (FastAPI)", "PostgreSQL"],
      },
      {
        layer: "Planned AI, OCR & Health Standards",
        technologies: [
          "Gemini / OpenAI APIs",
          "Production OCR (Tesseract / Document AI)",
          "Whisper Voice Intake",
          "ABDM / FHIR R4",
          "Docker Infrastructure",
        ],
      },
    ],
    technicalAccuracyNote:
      "The current repository is a client-side prototype using mock services and simulated AI intake, OCR, and audit logs. FastAPI, PostgreSQL, live Gemini/OpenAI calls, production OCR, Whisper, ABDM/FHIR, and Docker deployment are planned future integrations, not completed backend functionality.",
    disclaimer:
      "Clinical Decision Support Disclaimer: AI assists with information collection and summarization. It does not replace clinical judgment. Red-flag indicators are assistive signals, not diagnoses.",
    contextSpecs: [
      { label: "HACKATHON", value: "Smart India Hackathon 2026" },
      { label: "PROBLEM STATEMENT", value: "SIH26047 — Patient Case Taking" },
      { label: "THEME & CATEGORY", value: "MedTech · Software" },
      { label: "TEAM", value: "NEXUS CREW" },
    ],
    learningAndContribution: [
      "Architected role-separated navigation and page structures across Patient, Doctor, and Admin modules using React 19 and React Router v7.",
      "Built custom Vanilla CSS design tokens and structured multi-step intake interfaces for clinical readability.",
      "Defined clear service boundaries between current client-side mock services and planned FastAPI/PostgreSQL production endpoints.",
    ],
    githubUrl: "https://github.com/avanishydvv/JEEVAN-SETU",
    liveDemoUrl: null,
    thumbnailStem: "assets/projects/jeevan-setu/cover",
    expectedThumbnailPath: "public/assets/projects/jeevan-setu/cover.png",
    screenshotSlots: [
      {
        id: "js-patient",
        caption: "Patient Portal — Guided Case Taking & Report Upload",
        expectedPath: "public/assets/projects/jeevan-setu/01-patient-portal.png",
        assetStem: "assets/projects/jeevan-setu/01-patient-portal",
      },
      {
        id: "js-doctor",
        caption: "Doctor Workstation — Priority Queue & Clinical Summary",
        expectedPath: "public/assets/projects/jeevan-setu/02-doctor-workstation.png",
        assetStem: "assets/projects/jeevan-setu/02-doctor-workstation",
      },
      {
        id: "js-admin",
        caption: "Admin Console — Analytics & Role Access Simulation",
        expectedPath: "public/assets/projects/jeevan-setu/03-admin-console.png",
        assetStem: "assets/projects/jeevan-setu/03-admin-console",
      },
    ],
  },
];
