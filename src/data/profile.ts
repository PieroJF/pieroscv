export const profile = {
  name: 'Piero Jesus Flores Lopez',
  city: 'Birmingham, UK',
  email: 'pierojesus14@gmail.com',
  github: 'https://github.com/PieroJF',
  linkedin: 'https://www.linkedin.com/in/piero-jesus-flores-lopez/',
  pdf: '/cv/Piero-Flores-CV.pdf',
};

export const overview = {
  headline: 'Mechatronics and Robotics Engineer | Industrial Automation | Applied AI',
  location: 'Birmingham, United Kingdom',
  mobility: 'Open to relocation and travel',
  workStatus: 'UK Graduate visa valid until 10 December 2028',
  summary: [
    'I lead AI and automation projects at Elevate AI and hold an MSc in Robotics from the University of Birmingham. I have integrated a robot arm with a Siemens PLC, calibrated a wrist camera for fruit sorting and built AI tools used by hotel and office staff.',
    'I want to work in Physical AI, teaching robots to adapt their grasp to unfamiliar objects and measuring how often they succeed on real hardware.',
  ],
  targetRoles: 'Robotics Engineer, Robotics Software Engineer, Robotics Integration Engineer, Mechatronics Engineer, Industrial Automation Engineer and Applied AI Engineer.',
};

type Role = {
  title: string;
  company: string;
  location: string;
  period: string;
  highlights: (string | { before: string; label: string; project: string; after: string })[];
};

export const experience: Role[] = [
  {
    title: 'Head of AI & Automation', company: 'Elevate AI',
    location: 'Solihull, United Kingdom', period: 'November 2026 to Present',
    highlights: [
      'Review system designs, set technical priorities and coordinate fixes to keep client automations running.',
      'Lead the migration to company-managed infrastructure. Built export and cutover tools to move an internal sales system between environments.',
    ],
  },
  {
    title: 'AI Automation Engineer', company: 'Elevate AI',
    location: 'Solihull, United Kingdom', period: 'September 2026 to October 2026',
    highlights: [
      {
        before: 'Rebuilt an n8n workflow in TypeScript and Node.js to ',
        label: 'match purchase orders to jobs',
        project: 'purchase-orders',
        after: '. Used a language model to extract order details from emails.',
      },
      'Flagged ambiguous matches for review and required approval before any update. Ran the service in production alongside the manual process from October 2026.',
    ],
  },
  {
    title: 'Full-Stack Software Engineer', company: 'Bora Hotel Iquitos',
    location: 'Iquitos, Peru (remote)', period: 'November 2025 to September 2026',
    highlights: [
      {
        before: 'As sole engineer, replaced paper records and spreadsheets with a ',
        label: 'hotel management system',
        project: 'bora-pms',
        after: ' used daily by staff. Matched card payments to bank entries by authorisation code, amount and date.',
      },
      {
        before: 'Deployed a ',
        label: 'Spanish-language hotel assistant',
        project: 'hotel-ai-chatbot',
        after: ' using Claude, PostgreSQL full-text search and pgvector. Staff could check live room availability. Booking changes required confirmation by an authorised employee.',
      },
      'Added custom OCR parsing, queued retries and staff review to keep check-in moving when Azure Document Intelligence misread Peruvian identity cards.',
    ],
  },
  {
    title: 'Automation Engineer', company: 'Argos Energy Services',
    location: 'Mexico', period: 'October 2024 to October 2025',
    highlights: [
      {
        before: 'Wrote a C logger on a second Arduino to record CAN traffic. Used the logs to reconstruct the command sequence and ',
        label: 'control an industrial motor drive',
        project: 'drive-control',
        after: ' on the bench without the vendor’s PC software.',
      },
      {
        before: 'Automated ',
        label: 'SolidWorks drawing packs',
        project: 'drawing-automation',
        after: ' with Python and VBA through the COM API, reducing preparation time from hours to minutes per assembly. Added batch export to A3 and A4 PDFs.',
      },
    ],
  },
  {
    title: 'Mechanical Design Intern', company: 'Alfa Soldadura',
    location: 'Mexico', period: '2022',
    highlights: [
      'Created SolidWorks assemblies and drawings for welding equipment and checked manufacturing and quality control documents.',
    ],
  },
  {
    title: 'Engineering Intern', company: 'Argos Energy Services',
    location: 'Mexico', period: 'December 2020 to March 2021',
    highlights: [
      'Revised CAD models and bills of materials for downhole tools, coordinated sourcing with suppliers in Mexico and the US, and supported prototype testing and quality checks.',
    ],
  },
];

export const selectedProjects = [
  {
    slug: 'atelier-metrology', title: 'Atelier laser metrology for steel cylinders',
    context: 'Individual MSc thesis', period: '2026',
    summary: 'Designed a 43-part inspection system in SolidWorks, tested its motion in ROS 2 and built a Python measurement pipeline with 180 passing tests. I found that the simulated probe missed the last four of 62 positions inside the bore. In a separate study, refining the mesh reduced mean absolute diameter error from 143 to 1.8 µm across four outer sections.',
  },
  {
    slug: 'qarm-fruit-sorting', title: 'Fruit sorting with a Quanser QArm',
    context: 'University of Birmingham', period: '2026',
    summary: 'Calibrated the wrist-mounted RealSense D415, tuned the OpenCV detector and added offline voice control. Our team sorted 26 of 27 pieces of fruit in two standard trials and 7 of 14 with fruit touching, rotated or upside down. Quanser featured the project in its Community Showcase.',
  },
  {
    slug: 'fred-factory', title: 'FrED Factory assembly cell',
    context: 'Tecnológico de Monterrey', period: '2023',
    summary: 'Programmed a physical xArm 6 in Python to exchange signals with a Siemens S7-1200 PLC and trigger a Datalogic camera at six inspection points. Logged assembly phases of 125.9 and 118.7 seconds. The first ran 5.9 seconds over its two-minute target.',
  },
  {
    slug: 'moose-navigation', title: 'Clearpath Moose terrain mapping',
    context: 'University of Birmingham', period: '2026',
    summary: 'Built a C pipeline to map slope and roughness from LiDAR scans in Webots. Co-developed a six-state extended Kalman filter (EKF) for localisation. Our team processed over 4,735 scans and 800,000 points in simulation.',
  },
  {
    slug: 'robodk-fiab', title: 'Four-cobot assembly in RoboDK',
    context: 'University of Birmingham', period: '2025–26',
    summary: 'Designed a motorised XY stage and programmed four simulated ABB GoFa arms to assemble it. My station reader matched the RoboDK API on all 146 items and reproduced 131 pose matrices exactly.',
  },
  {
    slug: 'lattice-planning', title: 'Motion planning for a mobile robot',
    context: 'Individual project', period: '2026',
    summary: 'Implemented lattice A*, RRT and PRM in Python. I found a scaling error that placed the start and goal ten times further apart for A* than for the other two planners, invalidating the comparison.',
  },
  {
    slug: 'workflow-recovery', title: 'Recovery of interrupted AI workflows',
    context: 'Open-source project', period: '2026',
    summary: 'Built checks to tell a completed review from one that stopped before producing a report. In three recovery trials, my workflow preserved all valid files. The baseline lost work in each trial.',
  },
];

export const skills = [
  ['Robotics and perception', 'Python, C, C++, ROS 2 Jazzy, MoveIt 2, Gazebo, RViz, Webots, OpenCV, RGB-D cameras, hand-eye calibration, kinematics, LiDAR mapping and sensor fusion.'],
  ['Industrial automation and design', 'Siemens TIA Portal, Ladder Logic, SIMATIC HMI, CAN bus, Arduino, SolidWorks, RoboDK, MATLAB and Simulink.'],
  ['Applied AI and software', 'Hybrid retrieval-augmented generation (RAG), LLM tool calling, TypeScript, Node.js, React, PHP, Laravel, SQL, PostgreSQL, Docker, Linux, Git, pytest, Vitest and Playwright.'],
  ['Academic machine learning', 'Reinforcement learning with PPO, PyTorch, Stable-Baselines3 and Gymnasium.'],
];

export const education = [
  {
    title: 'MSc in Robotics', university: 'University of Birmingham, United Kingdom',
    period: 'September 2025 to September 2026',
  },
  {
    title: 'BSc in Mechatronics Engineering', university: 'Tecnológico de Monterrey, Mexico',
    period: 'August 2019 to June 2024',
  },
];

export const qualifications = [
  ['Certifications', 'SOLIDWORKS Design Professional (CSWP) and Design Associate (CSWA), Dassault Systèmes, 2022.'],
  ['Languages', 'Spanish (native), English (advanced, IELTS Academic for UKVI 7.5) and German (basic).'],
];
