/**
 * data/content.js
 * ---------------------------------------------------------------
 * Portfolio Dataset — Vedh Jayesh Naik
 * Verified against public repositories at https://github.com/VoidVedh.
 * ---------------------------------------------------------------
 */

const PORTFOLIO_PROFILES = {
  vedh: {
    id: "vedh",
    name: "Vedh Jayesh Naik",
    shortName: "Vedh",
    initials: "VN",
    tagline: "Computer Science & Engineering student at ITM Kharghar, interested in cybersecurity, cloud infrastructure, and data science.",
    avatar: "assets/profile/vedh-p5.webp",
    avatarFallback: "assets/profile/vedh-p5.png",
    realPhoto: "assets/profile/vedh.jpg",
    location: "Ghansoli, Navi Mumbai, India",
    email: "vedh1440@gmail.com",
    resumeUrl: "assets/resume.pdf",
    roleTitle: "COMPUTER ENGINEER",
    statusBadge: "Open to internships",
    socials: [
      { name: "GitHub", url: "https://github.com/VoidVedh", icon: "github" },
      { name: "LinkedIn", url: "https://www.linkedin.com/in/vedh-naik-b559b4321/", icon: "linkedin" },
      { name: "Email", url: "mailto:vedh1440@gmail.com", icon: "mail" }
    ],
    intro: {
      headline: "Intro",
      paragraphs: [
        "I'm a third-year B.Tech Computer Science & Engineering student at ITM Kharghar (Direct Second Year entry). Before that, I completed a Diploma in Computer Engineering at VPM Polytechnic, Thane (MSBTE), where I built my foundation in programming, data structures, and computer networks — and won 1st Prize at the Internal Smart India Hackathon 2024.",
        "My main interests are full-stack web engineering, cybersecurity, and cloud infrastructure. I enjoy building practical security tools like deterministic QR/URL phishing scanners in Python, shipping full-stack apps with React, Firebase, and Supabase, and working with Linux, AWS, and Docker.",
        "Right now I'm building AIUI (an autonomous UI-to-code engineering agent in TypeScript) alongside my coursework, and I'm looking for a software engineering, web, cloud, or cybersecurity internship where I can contribute to real production systems."
      ]
    },
    quotes: [
      {
        text: "Simplicity is prerequisite for reliability.",
        author: "Edsger W. Dijkstra"
      },
      {
        text: "Make it work, make it right, make it fast.",
        author: "Kent Beck"
      },
      {
        text: "The only way to do great work is to love what you do.",
        author: "Steve Jobs"
      }
    ],
    projects: [
      {
        id: "chatapp",
        title: "ChatApp — Real-Time Messaging Platform",
        role: "Full-Stack Project",
        category: "web",
        badge: "Live",
        description: "A full-stack real-time messaging web application built with React, Vite, and Firebase (Auth, Firestore, Realtime Database, and Cloud Storage) with an editorial newspaper light/dark interface.",
        highlights: [
          "Firebase Auth with email/password, Google Sign-In, email verification, and atomic unique username reservation via transactions",
          "Separated private accounts and public profiles, deterministic 1-to-1 DM IDs, group RBAC (owner/admin/member), and deny-by-default Firestore & Storage security rules",
          "Low-latency online/away/DND presence (with onDisconnect tracking), typing indicators, plus Vitest rules tests and Playwright E2E checks"
        ],
        tech: ["React", "Vite", "Firebase", "Firestore Rules", "Playwright"],
        links: [
          { label: "Live Site", url: "https://chatapp-six-lyart.vercel.app/" },
          { label: "GitHub", url: "https://github.com/VoidVedh/chatapp" }
        ]
      },
      {
        id: "aiui",
        title: "AIUI — Autonomous UI-to-Code Agent",
        role: "Ongoing Project",
        category: "ai",
        badge: "Ongoing",
        ongoing: true,
        description: "An ongoing engineering agent that inspects UI screenshots or Figma designs, extracts their design language into a canonical UI Intermediate Representation (UI IR), generates frontend code, and visually self-corrects it.",
        highlights: [
          "Decoupled perception-to-code architecture using a unified UI IR, DesignTokenEngine, and ComponentPlanner",
          "Multi-target code synthesis (React, Vanilla JS, Flutter) paired with AST code validation and auto-healing",
          "Iterative verification loop rendering generated builds inside an isolated Playwright sandbox"
        ],
        tech: ["TypeScript", "React 19", "Vite 6", "Playwright", "Vitest"],
        links: [
          { label: "GitHub", url: "https://github.com/VoidVedh/AIUI" }
        ]
      },
      {
        id: "quishing-scanner",
        title: "Quishing (QR Code) & URL Risk Scanner",
        role: "Cybersecurity Tool",
        category: "security",
        badge: "Python CLI",
        description: "A deterministic, rule-based and heuristic Python CLI and library for detecting QR-code phishing (quishing) and malicious URLs with zero AI/ML dependencies.",
        highlights: [
          "Deterministic local QR decoding via zxing-cpp and Pillow with RGBA, EXIF, low-contrast, and inverted image handling",
          "Offline URL analysis (tldextract) catching punycode/Unicode homographs, confusable skeletons, Damerau-Levenshtein typosquatting, combosquatting, and raw/obfuscated IP hosts",
          "Bounded stream=True HTTP redirect chain inspection tracking cross-domain hops, loops, and HTTPS downgrades, backed by a pytest suite"
        ],
        tech: ["Python", "ZXing-C++", "tldextract", "Security Heuristics", "pytest"],
        links: [
          { label: "GitHub", url: "https://github.com/VoidVedh/quishing-url-risk-scanner" }
        ]
      },
      {
        id: "sportxtreme",
        title: "SportXtreme Events Platform",
        role: "Client / Startup",
        category: "web",
        badge: "Live Startup",
        description: "Built for a friend's sports startup: a modern event management web platform for listing tournaments, leagues, marathons, and school championships, featuring online registration and an admin dashboard.",
        highlights: [
          "Built with React 18, Vite, and React Router; data and auth handled through Supabase",
          "Database schema changes tracked as numbered SQL migration files",
          "Deployed on Vercel with Playwright smoke tests"
        ],
        tech: ["React", "Vite", "Supabase", "JavaScript"],
        links: [
          { label: "Live Site", url: "https://sportxtreme-events.vercel.app" },
          { label: "GitHub", url: "https://github.com/VoidVedh/sportxtreme-events" }
        ]
      },
      {
        id: "right-raise-sih",
        title: "Right Raise — Faculty Career Advancement",
        role: "Team Right Raise · SIH 2024 (PS 1613)",
        category: "web",
        badge: "1st Winner · Internal SIH",
        description: "1st Place winner at Internal Smart India Hackathon 2024 (VPM's Polytechnic, Thane — IIC, Sept 2024). Problem Statement 1613 (Smart Education): automated merit-based career advancement evaluation platform for higher education faculty.",
        highlights: [
          "Awarded 1st Winner of Internal Smart India Hackathon 2024 (Institution's Innovation Council, VPM's Polytechnic Thane)",
          "Full-stack architecture designed with React.js, Node.js, Express.js, WebSockets, and MongoDB",
          "Automated document parsing and objective evaluation pipeline using Python, OCR, PyPDF2, TensorFlow, and Hugging Face Transformers"
        ],
        tech: ["React.js", "Node.js", "Express.js", "MongoDB", "Python", "OCR / NLP"],
        certificate: {
          title: "1st Winner — Internal Smart India Hackathon 2024",
          issuer: "VPM's Polytechnic, Thane · Institution's Innovation Council (IIC)",
          date: "19 Sept 2024",
          webp: "assets/certificates/sih-2024-winner.webp",
          jpg: "assets/certificates/sih-2024-winner.jpg"
        },
        links: []
      },
      {
        id: "aws-sqs-sns",
        title: "Amazon SQS & SNS Order Architecture",
        role: "AWS College Project",
        category: "cloud",
        badge: "Case Study 15",
        description: "B.Tech CSE AWS case study designing decoupled order processing and customer notifications for an e-commerce application using Amazon SQS and Amazon SNS.",
        highlights: [
          "Contrasted point-to-point pull message queues (Amazon SQS) against publish-subscribe push notification topics (Amazon SNS)",
          "Architected OrderProcessingQueue for durable order buffering alongside OrderNotifications for real-time customer alerts",
          "Documented end-to-end architecture diagrams, evidence screenshots, and formal practical report"
        ],
        tech: ["AWS", "Amazon SQS", "Amazon SNS", "Cloud Architecture"],
        links: [
          { label: "GitHub", url: "https://github.com/VoidVedh/AWS-internal-project" }
        ]
      },
      {
        id: "devops-compose",
        title: "Docker Compose Multi-Container Stack",
        role: "DevOps Practical",
        category: "cloud",
        badge: "Case Study 10",
        description: "DevOps college practical managing a multi-container Python Flask web server and Redis data store visit-counter application via a single reproducible compose.yaml.",
        highlights: [
          "Containerized Python Flask web service connected to official redis:7-alpine over an isolated private Docker network",
          "Configured service-name discovery, ports, environment variables, health checks, and persistent storage declaratively",
          "Single-command lifecycle management (docker compose up / down) across dev and lab machines"
        ],
        tech: ["Docker", "Docker Compose", "Python", "Flask", "Redis"],
        links: [
          { label: "GitHub", url: "https://github.com/VoidVedh/DEVOPS_Internal" }
        ]
      },
      {
        id: "cpp-dsa",
        title: "C++ Data Structures & Algorithms",
        role: "Self-Study",
        category: "ai",
        badge: "Learning",
        description: "My running repository for learning data structures and algorithms in C++ from scratch — core concepts, common patterns, and practice problems.",
        highlights: [
          "Implementations of fundamental data structures and algorithms",
          "Practice problems worked through step by step"
        ],
        tech: ["C++", "DSA"],
        links: [
          { label: "GitHub", url: "https://github.com/VoidVedh/CPP_PROJECTS" }
        ]
      }
    ],
    skills: [
      {
        title: "Languages & Web",
        items: ["JavaScript", "TypeScript", "Python", "C++", "Java (Core)", "SQL", "HTML5", "CSS3", "React.js", "Vite", "Flask"]
      },
      {
        title: "Backend, Cloud & DevOps",
        items: ["Firebase", "Supabase", "AWS (SQS, SNS, Fundamentals)", "Docker", "Docker Compose", "Redis", "Git", "GitHub"]
      },
      {
        title: "Cybersecurity & Testing",
        items: ["Linux Fundamentals", "WSL", "Wireshark (Basic)", "Nmap (Basic)", "URL/QR Phishing Analysis", "Playwright", "Vitest", "pytest"]
      },
      {
        title: "Languages",
        items: ["English", "Hindi", "Marathi"]
      }
    ],
    achievements: [
      {
        id: "sih-2024-internal",
        title: "1st Winner — Internal Smart India Hackathon 2024",
        issuer: "VPM's Polytechnic, Thane · Institution's Innovation Council (IIC)",
        date: "19 Sept 2024",
        summary: "Awarded 1st Place with Team Right Raise for Problem Statement 1613 (Smart Education — Automated System for Career Advancements of Faculty in Higher Education).",
        webp: "assets/certificates/sih-2024-winner.webp",
        jpg: "assets/certificates/sih-2024-winner.jpg"
      }
    ],
    education: [
      {
        degree: "B.Tech in Computer Science & Engineering",
        institution: "ITM, Kharghar (Direct Second Year Entry)",
        period: "2025 – Expected 2028",
        notes: "Currently pursuing (Third Year)."
      },
      {
        degree: "Diploma in Computer Engineering",
        institution: "VPM Polytechnic, Thane (MSBTE)",
        period: "2022 – 2025",
        notes: "Percentage: 71.94%"
      },
      {
        degree: "Class X (ICSE)",
        institution: "Vibgyor High School, Airoli",
        period: "2022",
        notes: "Percentage: 76.17%"
      }
    ],
    learning: [
      {
        title: "AWS & Infrastructure as Code",
        tag: "Cloud",
        summary: "Working through AWS fundamentals and writing Terraform for VPCs, EC2, and RDS in my own projects."
      },
      {
        title: "Linux & Network Security",
        tag: "Security",
        summary: "Building comfort with the Linux command line, packet analysis, and service discovery in lab environments."
      },
      {
        title: "MERN Stack",
        tag: "Web",
        summary: "Extending my React knowledge toward Node.js, Express, and MongoDB for full-stack applications."
      }
    ]
  }
};

if (typeof module !== 'undefined' && module.exports) {
  module.exports = PORTFOLIO_PROFILES;
}
