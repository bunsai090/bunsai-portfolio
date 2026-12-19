export interface ProjectItem {
  id: string;
  slug?: string;
  title: string;
  category: string;
  featured: boolean;
  summary: string;
  highlights: string[];
  stack: string[];
  repoUrl: string | null;
  repoLabel?: string;
  imageUrl: string;
  year: string;
  sortOrder?: number;
}

export interface ExperienceItem {
  id: string;
  role: string;
  organization: string;
  period: string;
  current?: boolean;
  summary: string;
  highlights: string[];
  sortOrder?: number;
}

export interface SkillGroup {
  id?: string;
  category: string;
  items: string[];
  sortOrder?: number;
}

export interface CertificateItem {
  id: string;
  title: string;
  issuer: string;
  date: string;
  credentialCode?: string;
  description: string;
  imageUrl: string;
  sortOrder?: number;
}

export interface SocialLink {
  label: string;
  href: string;
  handle: string;
}

export interface FocusItem {
  title: string;
  detail: string;
}

export interface DeskData {
  musicTrack: string;
  musicArtist: string;
  musicPlaying: boolean;
  musicUrl: string;
  shippedNote: string;
  shippedAt: string;
  editorSetup: string;
  hardwareSetup: string;
  terminalShell: string;
}

export interface ProfileData {
  fullName: string;
  shortName: string;
  handle: string;
  brand: string;
  role: string;
  location: string;
  district: string;
  timeZone: string;
  educationShort: string;
  availability: string;
  tagline: string;
  aboutParagraphs: string[];
  interests: string[];
  portraitHeroUrl: string;
  portraitAboutUrl: string;
  resumeUrl: string;
  email: string;
  phone: string;
  socials: SocialLink[];
}

export const PROFILE: ProfileData = {
  fullName: 'John Christian R. Saporno',
  shortName: 'John Christian Saporno',
  handle: '@bunsai',
  brand: 'bunsai',
  role: 'Frontend Developer & BS Information Technology Student',
  location: 'Zamboanga City, Philippines',
  district: 'Sea Breeze, Zamboanga City',
  timeZone: 'Asia/Manila',
  educationShort: 'BS InfoTech (Web & Mobile) · ZPPSU · GWA 1.48',
  availability: 'Available for select projects',
  tagline:
    'I build responsive React interfaces and practical full-stack systems—pairing design-first thinking in Figma with clean, maintainable code.',
  aboutParagraphs: [
    'I am a 3rd-year BS Information Technology student at Zamboanga Peninsula Polytechnic State University who learns by shipping real systems—from QR-enabled campus maintenance tools to multi-role school portals.',
    'My workflow blends a design-first mindset in Figma with React, TypeScript, Vite, and Firebase on the frontend, backed by hands-on experience in Node.js, PHP, MySQL, and computer systems maintenance.',
  ],
  interests: ['Music', 'Movies', 'Gaming', 'Anime'],
  portraitHeroUrl:
    'https://bunsaiportfolio.vercel.app/assets/bunz_photo-CcFoCiTj.png',
  portraitAboutUrl:
    'https://bunsaiportfolio.vercel.app/assets/bunz_aboutme-CTo1u90q.png',
  resumeUrl: '/John_Christian_R_Saporno_Resume.pdf',
  email: 'bunsai090saporno@gmail.com',
  phone: '+63 992 575 0069',
  socials: [
    {
      label: 'GitHub',
      href: 'https://github.com/bunsai090',
      handle: 'github.com/bunsai090',
    },
    {
      label: 'LinkedIn',
      href: 'https://www.linkedin.com/in/saporno-john-christian-r-885568399/',
      handle: 'in/saporno-john-christian-r',
    },
    {
      label: 'Facebook',
      href: 'https://www.facebook.com/Buunsai',
      handle: 'fb.com/Buunsai',
    },
    {
      label: 'Instagram',
      href: 'https://www.instagram.com/buuunnnsaii/',
      handle: '@buuunnnsaii',
    },
    {
      label: 'TikTok',
      href: 'https://www.tiktok.com/@buunsai',
      handle: '@buunsai',
    },
  ],
};

export const CURRENT_FOCUS: FocusItem[] = [
  {
    title: 'Interactive React & UI Systems',
    detail:
      'Refining component composition, accessible keyboard patterns, and tactile micro-interactions with TypeScript and Tailwind CSS.',
  },
  {
    title: 'Full-Stack School & Ops Tooling',
    detail:
      'Building real-time dashboards and workflow automation backed by Firebase, Node.js, and relational databases.',
  },
];

export const DEFAULT_DESK: DeskData = {
  musicTrack: 'Kalapastangan',
  musicArtist: 'fitterkarma',
  musicPlaying: true,
  musicUrl: 'https://open.spotify.com/search/kalapastangan/tracks',
  shippedNote: '3D Hire Me ID card, Atelier Pass QR & Solar icon pass',
  shippedAt: 'Dec 2026',
  editorSetup: 'VS Code · Antigravity',
  hardwareSetup: 'Custom PC · TESDA CSS Tuned',
  terminalShell: 'React 19 · TS · Tailwind v4',
};

export const PROJECTS: ProjectItem[] = [
  {
    id: 'assetlink-qr-maintenance',
    title: 'AssetLink — QR School Asset & Maintenance System',
    category: 'React 18 · Operations',
    featured: true,
    year: '2025',
    summary:
      'QR-code facility reporting and repair tracking system connecting classroom inspections with campus maintenance teams in real time.',
    highlights: [
      'Generates scannable QR asset tags so students and staff can report broken equipment directly from classrooms.',
      'Coordinates repair queues, technician status updates, and asset lifecycle metrics with Recharts and TanStack Query.',
      'Built on React 18, Firebase v12, shadcn/ui, Framer Motion, and GSAP for responsive desktop and mobile workflows.',
    ],
    stack: [
      'React 18',
      'Vite',
      'Tailwind CSS',
      'Firebase',
      'TanStack Query',
      'Framer Motion',
      'GSAP',
      'Recharts',
      'shadcn/ui',
    ],
    repoUrl:
      'https://github.com/bunsai090/-AssetLink-School-Asset-Management-System-with-QR-Code-Enabled-Repair-Tracking-',
    imageUrl:
      'https://bunsaiportfolio.vercel.app/assets/Asset%20_%20Maintenance%20Management%20System%20With%20QR-CODe-C_ApkSEY.png',
  },
  {
    id: 'cics-attendance-notification',
    title: 'Automated CICS Student Attendance & Parental Notification',
    category: 'PHP · School System',
    featured: true,
    year: '2025',
    summary:
      'Multi-role attendance tracking portal for admins, faculty, and students with automated daily email alerts to parents.',
    highlights: [
      'Dedicated role-based views for administrators, instructors, and students to record and audit daily attendance.',
      'Automates end-of-day parental notification emails when attendance anomalies or absences occur.',
      'Backed by structured PHP and MySQL queries for fast class roster lookups.',
    ],
    stack: ['PHP', 'MySQL', 'JavaScript', 'CSS'],
    repoUrl:
      'https://github.com/Ampexqt/CICS-Students-Access-and-Attendance-System-with-Automated-Parental-Notification',
    imageUrl:
      'https://bunsaiportfolio.vercel.app/assets/CICS%20STUDENT%20ACCESS%20AND%20ATTENDANCE%20SYSTEM-DT_b6ga8.png',
  },
  {
    id: 'axztech-it-solutions',
    title: 'AzxTech IT Solutions Company Website',
    category: 'React · Internship Capstone',
    featured: true,
    year: '2025',
    summary:
      'Frontend and UI/UX internship capstone built during OJT to showcase modern IT services and client solutions.',
    highlights: [
      'Collaborated with the engineering team during 240-hour OJT to design and ship the company landing experience.',
      'Structured responsive service sections, clear typography, and fast Vite bundle delivery.',
    ],
    stack: ['React', 'Vite', 'Tailwind CSS', 'JavaScript'],
    repoUrl: null,
    repoLabel: 'Internship Deliverable · Private Repo',
    imageUrl:
      'https://bunsaiportfolio.vercel.app/assets/AzxTech%20IT%20Solution-DDTLyE_h.png',
  },
  {
    id: 'executive-dashboard',
    title: 'Executive Sales & Crew Dashboard',
    category: 'FeathersJS · Analytics',
    featured: false,
    year: '2024',
    summary:
      'Centralized executive analytics interface surfacing live sales, top-performing products, and crew performance metrics.',
    highlights: [
      'Aggregates transactional PostgreSQL data through FeathersJS services into concise operational views.',
      'Designed to help decision-makers spot revenue shifts and staff throughput at a glance.',
    ],
    stack: ['FeathersJS', 'PostgreSQL', 'CSS'],
    repoUrl: 'https://github.com/codeyatoh/executive-dashboard-frontend',
    imageUrl:
      'https://bunsaiportfolio.vercel.app/assets/executive%20dashboard-BM64dP-i.png',
  },
  {
    id: 'ordering-management-system',
    title: 'Ordering Management System',
    category: 'React · Commerce Ops',
    featured: false,
    year: '2024',
    summary:
      'Dual-sided ordering and sales tracking web app built to streamline fulfillment for both staff and customers.',
    highlights: [
      'Synchronizes active orders and sales totals in real time via Firebase.',
      'Includes visual revenue breakdowns built with Chart.js for rapid daily reconciliation.',
    ],
    stack: ['React', 'Vite', 'Firebase', 'Chart.js', 'CSS'],
    repoUrl: 'https://github.com/codeyatoh/Ordering-System',
    imageUrl:
      'https://bunsaiportfolio.vercel.app/assets/ordering%20management%20system-Bzw6oWzM.png',
  },
  {
    id: 'student-management-system',
    title: 'Student Management System',
    category: 'React · Records Portal',
    featured: false,
    year: '2024',
    summary:
      'Administrative records system for organizing student profiles, monitoring academic performance, and simplifying daily registrar tasks.',
    highlights: [
      'Clean CRUD workflows backed by Firebase for fast record search and status updates.',
      'Focused on clear form hierarchy and low-friction data entry for staff.',
    ],
    stack: ['React', 'Vite', 'Firebase', 'CSS'],
    repoUrl: 'https://github.com/codeyatoh/student-management-system',
    imageUrl:
      'https://bunsaiportfolio.vercel.app/assets/student_management_system-CGQ13HXX.png',
  },
  {
    id: 'personal-website-v1',
    title: 'Personal Website (v1)',
    category: 'React 19 · Archive',
    featured: false,
    year: '2025',
    summary:
      'Earlier personal developer portfolio built with React 19, Vite, EmailJS contact delivery, and scroll-triggered reveals.',
    highlights: [
      'Served as my first public web showcase linking projects, certificates, and CV downloads.',
      'Replaced in this v2 rebuild to fix navigation overlap, unify certificate dates, and add interactive Craft Lab primitives.',
    ],
    stack: ['React 19', 'Vite', 'CSS', 'EmailJS'],
    repoUrl: 'https://github.com/bunsai090/portfolio_1',
    imageUrl:
      'https://bunsaiportfolio.vercel.app/assets/personal%20website-j0EU25xR.png',
  },
];

export const EXPERIENCE: ExperienceItem[] = [
  {
    id: 'build-with-ai-2026',
    role: 'Team Recursia — Build With AI Hackathon 2026',
    organization: 'Zamboanga City Hackathon',
    period: 'May 2026',
    current: true,
    summary:
      'Built an AI-powered waste management web prototype with automated image scanning, waste classification workflows, and interactive e-waste facility mapping.',
    highlights: [
      'Engineered a responsive front-end interface using React, TypeScript, Vite, and Framer Motion for real-time feedback during live demos.',
      'Designed automated image scanning and waste classification workflows paired with interactive e-waste facility mapping.',
    ],
  },
  {
    id: 'axztech-frontend',
    role: 'Front-End Developer',
    organization: 'Axztech IT Solutions',
    period: 'May 2025 – Aug 2025',
    summary:
      'Built component-based React, TypeScript, and Firebase web applications alongside Node.js server logic.',
    highlights: [
      'Developed responsive web applications using React, TypeScript, and Firebase.',
      'Created reusable UI components and user-friendly interfaces based on client requirements.',
      'Integrated Firebase for real-time data management and used Node.js for basic backend operations.',
    ],
  },
  {
    id: 'zppsu-bsit',
    role: 'BS in Information Technology (Major in Web & Mobile Systems)',
    organization: 'Zamboanga Peninsula Polytechnic State University — CICS',
    period: 'Aug 2023 – 2027',
    current: true,
    summary:
      'BSIT undergraduate (GWA: 1.48, Dean’s Lister 2024–2025) focusing on frontend engineering, web & mobile systems, and systems maintenance.',
    highlights: [
      'Active builder of campus operational systems including QR asset maintenance and automated attendance portals.',
      'Participant in Google DevFest Zamboanga Peninsula 2025 and Build With AI Hackathon 2026.',
    ],
  },
  {
    id: 'zppsu-shs-ojt',
    role: 'Administrative Assistant',
    organization: 'ZPPSU – Senior High School Office',
    period: 'Apr 2024 – Jun 2024',
    summary:
      'Organized and digitized student records and verified academic grade sheets for fast, accurate retrieval.',
    highlights: [
      'Organized and digitized student records for faster and easier data retrieval.',
      'Encoded, updated, and verified student grades and academic information.',
    ],
  },
  {
    id: 'scc-lab-maintenance',
    role: 'IT Support / Computer Maintenance',
    organization: 'Southern City Colleges',
    period: 'Oct 2023 – Dec 2023',
    summary:
      'Maintained 30+ computer laboratory units, OS installations, hardware diagnostics, and campus networking.',
    highlights: [
      'Maintained and cleaned 30+ computer units through hardware inspection and troubleshooting.',
      'Installed operating systems, configured drivers, and replaced defective hardware components.',
      'Assisted with basic networking and resolved computer connectivity issues.',
    ],
  },
];

export const SKILL_GROUPS: SkillGroup[] = [
  {
    category: 'Frontend & UI',
    items: [
      'React',
      'TypeScript',
      'JavaScript',
      'Tailwind CSS',
      'HTML5',
      'CSS3',
      'Bootstrap',
      'shadcn/ui',
      'Framer Motion',
    ],
  },
  {
    category: 'Backend & Data',
    items: ['Node.js', 'Firebase', 'PHP', 'Laravel', 'MySQL', 'PostgreSQL', 'REST APIs', 'FeathersJS'],
  },
  {
    category: 'Tools, Mobile & Systems',
    items: [
      'Vite',
      'Figma',
      'Miro',
      'Git',
      'GitHub',
      'Docker',
      'Flutter',
      'Vercel',
      'Arduino',
      'VS Code',
      'Python',
      'Java',
      'C++',
      'npm',
      'Yarn',
      'XAMPP',
    ],
  },
];

export const CERTIFICATES: CertificateItem[] = [
  {
    id: 'zuitt-gdg-bootcamp',
    title: 'Basic Web Development Workshop (Free Coding Bootcamp)',
    issuer: 'ZUITT & Google Developer Groups on Campus',
    date: 'Feb 2026',
    credentialCode: '06313',
    description:
      'Completed hands-on web development bootcamp covering HTML, CSS, and foundational web engineering workflows.',
    imageUrl:
      'https://bunsaiportfolio.vercel.app/assets/Free%20Coding%20Bootcamp-DnBpPtBj.png',
  },
  {
    id: 'dict-notebooklm',
    title: 'AI for Education: Unlocking the Power of NotebookLM',
    issuer: 'Department of Information and Communications Technology (DICT)',
    date: 'Jan 2026',
    description:
      'Webinar exploring practical AI-assisted research and knowledge synthesis workflows using NotebookLM.',
    imageUrl:
      'https://bunsaiportfolio.vercel.app/assets/AI%20Education%20NotebookLM.png-B9fM3-vx.png',
  },
  {
    id: 'gdg-devfest-2025',
    title: 'Google DevFest Zamboanga Peninsula 2025',
    issuer: 'Google Developer Group Zamboanga',
    date: 'Nov 2025',
    credentialCode: 'BE923B8E',
    description:
      'Participated in regional Google Developer Group technical sessions on modern web, cloud, and AI tooling.',
    imageUrl:
      'https://bunsaiportfolio.vercel.app/assets/Google%20Developer%20Group%20Certicate-CzV8OVm8.png',
  },
  {
    id: 'axztech-ojt-2025',
    title: 'OJT Completion Certificate (240 Hours)',
    issuer: 'Axztech IT Solutions',
    date: 'Jul 2025',
    credentialCode: '2025JRS0020810',
    description:
      'Completed 240 hours of On-the-Job Training (June 23 – July 25, 2025) building frontend interfaces and IT solutions.',
    imageUrl:
      'https://bunsaiportfolio.vercel.app/assets/OJT%20Axztech%20IT%20Solutions-DJsubbyi.png',
  },
  {
    id: 'cisco-networking-basics',
    title: 'Networking Basics',
    issuer: 'Cisco Networking Academy',
    date: 'Jun 2025',
    credentialCode: 'AAR-TOD-2026-ZAM-010-411',
    description:
      'Verified foundational coursework in network architecture, IP addressing, protocols, and connectivity troubleshooting.',
    imageUrl:
      'https://bunsaiportfolio.vercel.app/assets/Networking%20Basics-lI0NdUi8.png',
  },
  {
    id: 'bshs-css-training',
    title: 'Computer System Servicing Training',
    issuer: 'Baliwasan Senior High School Stand-Alone',
    date: 'Mar 2023',
    description:
      'Completed practical training in workstation hardware maintenance, diagnostics, and operating system setup.',
    imageUrl:
      'https://bunsaiportfolio.vercel.app/assets/Computer%20System%20Servicing%20Training-BwfN9wg6.jpg',
  },
  {
    id: 'tesda-ncii-css',
    title: 'National Certificate II (NCII) — Computer Systems Servicing',
    issuer: 'TESDA',
    date: 'Jan 2023',
    description:
      'Philippine national competency certification in computer hardware servicing, OS deployment, and network setup.',
    imageUrl:
      'https://bunsaiportfolio.vercel.app/assets/National%20Certificate%20II-KL45DkUx.jpg',
  },
];
