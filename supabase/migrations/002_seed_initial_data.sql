-- ============================================================================
-- Migration 002: Seed Verified Initial Portfolio Content (Idempotent)
-- Safe to run after 001_initial_schema.sql.
-- Does NOT insert fake resumes or fake contact messages.
-- ============================================================================

-- 1. Profile
insert into public.profiles (
  id,
  full_name,
  professional_title,
  headline,
  hero_intro,
  about,
  college,
  degree,
  branch,
  affiliation,
  current_year,
  graduation_year,
  location,
  contact_email
) values (
  'default',
  'Avanish Yadav',
  'Aspiring Software Development Engineer',
  'Building. Learning. Improving.',
  'Second-year B.Tech Computer Science and Engineering student at Buddha Institute of Technology, Gorakhpur. Focused on web application development and Data Structures & Algorithms in Java.',
  E'I''m Avanish Yadav, a second-year Computer Science Engineering student at Buddha Institute of Technology, Gorakhpur.\n\nI enjoy building web applications, exploring new technologies, and solving programming problems. Alongside web development, I''m learning Data Structures and Algorithms using Java to strengthen my problem-solving and programming fundamentals.\n\nI believe in learning by building, and I enjoy working on projects that help me apply what I learn in practice.\n\nCurrently focused on improving my development skills and growing towards a career in Software Engineering.',
  'Buddha Institute of Technology, Gorakhpur',
  'B.Tech',
  'Computer Science and Engineering',
  'Affiliated with AKTU',
  '2nd Year (Currently Pursuing)',
  'Expected Graduation: 2029',
  'Gorakhpur, Uttar Pradesh, India',
  'avanishydvv@gmail.com'
)
on conflict (id) do nothing;

-- 2. Skills (Verified 9 skills)
insert into public.skills (name, category, display_order) values
  ('C', 'Programming Languages', 1),
  ('C++', 'Programming Languages', 2),
  ('Java', 'Programming Languages', 3),
  ('JavaScript', 'Programming Languages', 4),
  ('HTML5', 'Frontend', 5),
  ('CSS3', 'Frontend', 6),
  ('Tailwind CSS', 'Frontend', 7),
  ('Git', 'Tools', 8),
  ('GitHub', 'Tools', 9)
on conflict (name, category) do nothing;

-- 3. Projects (Jeevan Plus, Time Arena, JeevanSetu)
insert into public.projects (
  slug, title, subtitle, category, status_label, visual_motif,
  short_description, full_description, problem_statement, solution,
  solution_decisions, features, feature_groups, technologies, current_stack, planned_stack,
  context_specs, learning_and_contribution, technical_accuracy_note, disclaimer,
  github_url, live_url, featured, visible, display_order
) values
(
  'jeevan-plus',
  'Jeevan Plus',
  'AI Organ Donation Management Platform',
  'Healthcare · Organ Donation Coordination',
  'Live Demo Available',
  'organ-grid',
  'An organ donation management platform designed to support organ donation workflows and improve coordination through a technology-driven system.',
  'Jeevan Plus is an organ donation management platform focused strictly on organ donation registration, recipient coordination, and structured clinical report support. It is built to organize donor-recipient information clearly and reduce manual coordination friction.',
  'Organ donation coordination involves time-sensitive verification across donor profiles, recipient eligibility records, and unstructured medical reports. Fragmented records and slow manual comparison can delay critical coordination steps.',
  'The platform combines a React frontend with a Node.js/Express API, MongoDB persistence, and a Python FastAPI microservice that handles report extraction and generates transparent, rule-based matching explanations rather than opaque scores.',
  '["Separated the primary web API (Node.js/Express + MongoDB) from document/matching utilities (Python FastAPI) so report processing stays modular.", "Implemented a deterministic rule-based matching engine to explain compatibility factors transparently without claiming a trained machine-learning model.", "Built dedicated client-side views with React and Vite, deployed on Vercel for accessible demonstration."]'::jsonb,
  '["Organ donation workflow and donor-recipient coordination", "Rule-based compatibility matching explanations", "Python FastAPI microservice for medical report extraction", "Node.js/Express API backed by MongoDB storage"]'::jsonb,
  '[{"moduleName": "Organ Donation Coordination", "items": ["Structured workflow focused exclusively on organ donation management and case coordination.", "Donor and recipient profile organization with compatibility criteria visibility."]}, {"moduleName": "Rule-Based Matching & Report Extraction", "items": ["Deterministic, rule-based matching engine that surfaces clear reasoning behind compatibility checks.", "Python FastAPI microservice dedicated to medical report text extraction and explanation formatting."]}, {"moduleName": "Web Application & Persistence", "items": ["Responsive React frontend deployed at jeevanplus.vercel.app.", "Node.js and Express backend service connected to MongoDB."]}]'::jsonb,
  '["React", "Vite", "Node.js", "Express", "MongoDB", "Python", "FastAPI", "Rule-Based Matching Engine"]'::jsonb,
  '[{"layer": "Frontend", "technologies": ["React", "Vite"]}, {"layer": "Backend API", "technologies": ["Node.js", "Express", "MongoDB"]}, {"layer": "Microservice & Matching", "technologies": ["Python", "FastAPI", "Rule-Based Matching Engine"]}]'::jsonb,
  null,
  '[{"label": "DOMAIN", "value": "Organ Donation Management"}, {"label": "MATCHING ENGINE", "value": "Rule-Based (Non-ML)"}, {"label": "ARCHITECTURE", "value": "React + Node/Express + FastAPI + MongoDB"}, {"label": "DEPLOYMENT", "value": "Live Frontend on Vercel"}]'::jsonb,
  '["Structured a multi-service web architecture separating React UI concerns, Express CRUD/API routes, and a Python FastAPI processing service.", "Designed transparent rule-based compatibility outputs so users can inspect why records match rather than relying on black-box claims.", "Practiced deploying and verifying a live frontend build on Vercel alongside structured data modeling in MongoDB."]'::jsonb,
  'Matching relies on a deterministic rule-based engine rather than a trained ML model. Note: The GitHub repository is currently private, so implementation details reflect verified architecture context and the live Vercel deployment.',
  null,
  'https://github.com/avanishydvv/JEEVAN-PLUS',
  'https://jeevanplus.vercel.app/',
  true,
  true,
  1
),
(
  'time-arena',
  'Time Arena',
  'Productivity, Focus & Community Platform',
  'Productivity · Client-Side Web App',
  'Live Demo Available',
  'focus-rings',
  'A productivity and focus platform combining focus timers, daily tasks, routines, community interaction, and productivity features.',
  'Time Arena is a browser-based productivity and daily routine application that brings together focus timing, habit tracking, community interaction, and administrative moderation inside a responsive dual-theme React interface.',
  'Many learners and students split their focus timers, daily task checklists, and peer accountability across disconnected tools, making consistency harder to maintain.',
  'Built an integrated React 18 single-page application using React Router DOM v6 and Tailwind CSS v4 that pairs personal focus tools (timer, routines, badges) with community spaces (Townhall, user chat, inbox, leaderboard) persisted locally in the browser.',
  '["Used browser LocalStorage as a self-contained mock backend so all interactive flows work immediately without cloud database dependencies.", "Implemented SHA-256 password hashing via the browser Web Crypto API and a 24-hour persistent session expiry for realistic client-side auth simulation.", "Added seamless Dark/Light theme persistence and a dedicated /admin route for user and completion oversight."]'::jsonb,
  '["Focus timer, daily tasks, and routine tracking", "Public Townhall, user chat, inbox, and announcements", "Leaderboard, badges, and achievement progression", "Browser LocalStorage mock backend + SHA-256 Web Crypto auth"]'::jsonb,
  '[{"moduleName": "Focus & Routine Execution", "items": ["Dedicated focus timer page paired with daily task and routine dashboards.", "Progress feedback through leaderboard rankings, badges, and user profiles."]}, {"moduleName": "Community & Communication", "items": ["Public Townhall feed for community interaction alongside announcements and user feedback views.", "Inbox and personal messaging workflows simulated across local user accounts."]}, {"moduleName": "Client-Side Security & Administration", "items": ["Passwords hashed client-side with Web Crypto API (SHA-256) with 24-hour session expiration.", "Dedicated Admin login and portal (/admin) to review registered users, task stats, and ban/unban states."]}]'::jsonb,
  '["React 18", "Vite", "React Router DOM v6", "Tailwind CSS v4", "Lucide React", "LocalStorage", "Web Crypto API"]'::jsonb,
  '[{"layer": "Frontend & Routing", "technologies": ["React 18", "Vite", "React Router DOM v6"]}, {"layer": "Styling & Icons", "technologies": ["Tailwind CSS v4", "Lucide React"]}, {"layer": "Browser Storage & Crypto", "technologies": ["LocalStorage (Mock Backend)", "Web Crypto API (SHA-256)"]}]'::jsonb,
  null,
  '[{"label": "DATA LAYER", "value": "Browser LocalStorage (Mock)"}, {"label": "SECURITY DEMO", "value": "Web Crypto API (SHA-256)"}, {"label": "UI FRAMEWORK", "value": "React 18 + Tailwind CSS v4"}, {"label": "DEPLOYMENT", "value": "Live on Vercel"}]'::jsonb,
  '["Practiced multi-page React routing with React Router DOM v6 across 12+ dedicated pages (Timer, Dashboard, Townhall, Inbox, Leaderboard, Admin).", "Implemented client-side state persistence, dual-theme switching, and Web Crypto SHA-256 hashing without external backend libraries.", "Built responsive mobile-first layouts in Tailwind CSS v4."]'::jsonb,
  'The current application runs entirely in the browser using LocalStorage as a mock backend. It does not connect to a cloud database or production server.',
  null,
  'https://github.com/avanishydvv/Time-Arenaa',
  'https://timearenaa.vercel.app',
  true,
  true,
  2
),
(
  'jeevan-setu',
  'JeevanSetu',
  'AI-Assisted Patient Case Taking & Clinical Documentation Platform',
  'MedTech · SIH 2026 Prototype',
  'Prototype · Not Deployed',
  'clinical-triage',
  'A healthcare-focused platform designed to streamline patient history collection and clinical documentation before doctor consultation.',
  'JeevanSetu (SIH26047, Smart India Hackathon 2026 — Team NEXUS CREW) is a multi-role clinical pre-consultation prototype connecting a Patient Portal, Doctor Workstation, and Admin Console to organize structured patient history before the physician enters consultation.',
  'In high-volume outpatient departments (OPDs), clinicians spend significant consultation time collecting repetitive baseline history, sorting disorganized physical reports, and entering routine documentation manually.',
  'Designed a three-portal React 19 + Vite 8 web prototype where patients complete guided case-taking and report uploads ahead of consultation, generating structured summaries and assistive red-flag signals for doctor review and verification.',
  '["Separated workflows into dedicated Patient, Doctor, and Admin role views using React Router v7 nested routes.", "Used Vanilla CSS design tokens instead of heavy UI frameworks to keep clinical layouts clean, readable, and theme-consistent.", "Modeled asynchronous clinical workflows cleanly via a LocalStorage mock service layer, keeping future FastAPI and PostgreSQL integration boundaries explicit."]'::jsonb,
  '["Patient Portal: guided case taking, report upload & AYUSH assessment", "Doctor Workstation: priority queue, red-flag signals & verification", "Admin Console: user/case management, analytics & audit log simulation", "Client-side prototype (SIH26047 · Team NEXUS CREW)"]'::jsonb,
  '[{"moduleName": "Patient Portal", "items": ["AI-guided case-taking interface for symptoms, duration, severity, and consent.", "Medical history, lifestyle factors, and AYUSH holistic assessment collection.", "Report upload interface with simulated OCR extraction and patient case summary review."]}, {"moduleName": "Doctor Workstation", "items": ["Priority-ordered patient case queue (Critical, High, Medium, Routine).", "Clinical summary view with assistive red-flag indicators and longitudinal medical history.", "Clinician notes editor and explicit case verification workflow."]}, {"moduleName": "Admin Console", "items": ["Patient and doctor account management with department and status controls.", "Case records monitoring, departmental analytics views, and role-based access matrix.", "Security audit log simulation for access traceability."]}]'::jsonb,
  '["React 19", "Vite 8", "React Router v7", "Vanilla CSS", "Lucide React", "LocalStorage / Mock Service Architecture", "Oxlint"]'::jsonb,
  '[{"layer": "Current Prototype Frontend", "technologies": ["React 19", "Vite 8", "React Router v7", "Vanilla CSS", "Lucide React"]}, {"layer": "Mock Data & Tooling", "technologies": ["LocalStorage / Mock Service Architecture", "Oxlint"]}]'::jsonb,
  '[{"layer": "Planned Backend & Storage", "technologies": ["Python (FastAPI)", "PostgreSQL"]}, {"layer": "Planned AI, OCR & Health Standards", "technologies": ["Gemini / OpenAI APIs", "Production OCR (Tesseract / Document AI)", "Whisper Voice Intake", "ABDM / FHIR R4", "Docker Infrastructure"]}]'::jsonb,
  '[{"label": "HACKATHON", "value": "Smart India Hackathon 2026"}, {"label": "PROBLEM STATEMENT", "value": "SIH26047 — Patient Case Taking"}, {"label": "THEME & CATEGORY", "value": "MedTech · Software"}, {"label": "TEAM", "value": "NEXUS CREW"}]'::jsonb,
  '["Architected role-separated navigation and page structures across Patient, Doctor, and Admin modules using React 19 and React Router v7.", "Built custom Vanilla CSS design tokens and structured multi-step intake interfaces for clinical readability.", "Defined clear service boundaries between current client-side mock services and planned FastAPI/PostgreSQL production endpoints."]'::jsonb,
  'The current repository is a client-side prototype using mock services and simulated AI intake, OCR, and audit logs. FastAPI, PostgreSQL, live Gemini/OpenAI calls, production OCR, Whisper, ABDM/FHIR, and Docker deployment are planned future integrations, not completed backend functionality.',
  'Clinical Decision Support Disclaimer: AI assists with information collection and summarization. It does not replace clinical judgment. Red-flag indicators are assistive signals, not diagnoses.',
  'https://github.com/avanishydvv/JEEVAN-SETU',
  null,
  true,
  true,
  3
)
on conflict (slug) do nothing;

-- 4. Certificates & Achievements
insert into public.certificates (title, subtitle, issuer, issue_date, duration, description, display_order)
select * from (values
  ('NPTEL Elite Certification', 'Data Structures and Algorithms Using Java', 'NPTEL', 'July–October 2026', '12 Weeks', 'Course: Data Structures and Algorithms Using Java', 1),
  ('Tech Yuva 11.0', 'Technical Model Presentation Competition', 'Buddha Institute of Technology, Gorakhpur', 'November 2026', '', 'Result: Runner-up / 2nd Position', 2)
) as v(title, subtitle, issuer, issue_date, duration, description, display_order)
where not exists (select 1 from public.certificates c where c.title = v.title);

-- 5. Social Links
insert into public.social_links (platform, label, handle, url, display_order, visible) values
  ('github', 'GitHub', '@avanishydvv', 'https://github.com/avanishydvv', 1, true),
  ('linkedin', 'LinkedIn', 'in/avanishydvv', 'https://www.linkedin.com/in/avanishydvv/', 2, true),
  ('x', 'X', '@Avanishydvv', 'https://x.com/Avanishydvv', 3, true),
  ('instagram', 'Instagram', '@avanishydvv', 'https://instagram.com/avanishydvv', 4, true),
  ('leetcode', 'LeetCode', 'u/avanishydvv', 'https://leetcode.com/u/avanishydvv/', 5, true),
  ('hashnode', 'Hashnode', 'avanishyadav.hashnode.dev', 'https://avanishyadav.hashnode.dev/', 6, true),
  ('website', 'Personal Website', 'avanishyadav.vercel.app', 'https://avanishyadav.vercel.app/', 7, true)
on conflict (platform) do nothing;

-- 6. Site Settings
insert into public.site_settings (setting_key, setting_value) values
  ('hire_me_available', 'true'::jsonb),
  ('hire_me_badge', '"Student · Aspiring SDE"'::jsonb),
  ('hire_me_heading', '"Open to internships, collaborative builds, and engineering conversations."'::jsonb),
  ('hire_me_description', '"As a second-year B.Tech Computer Science student, I am actively strengthening my software development and DSA fundamentals and welcome opportunities to contribute, learn, and build with engineering teams."'::jsonb),
  ('public_contact_note', '"Whether you want to discuss software engineering, internships, project feedback, or learning collaborations, feel free to write directly."'::jsonb),
  ('site_title', '"Avanish Yadav — Aspiring Software Development Engineer"'::jsonb),
  ('site_tagline', '"Second-year B.Tech CSE student focused on web engineering and DSA fundamentals."'::jsonb)
on conflict (setting_key) do nothing;
