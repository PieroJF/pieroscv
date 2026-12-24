import { projectHref } from '../lib/project-routes';

export const profile = {
  name: 'Piero Jesus Flores Lopez',
  city: 'Birmingham, UK',
  email: 'pierojesus14@gmail.com',
  github: 'https://github.com/PieroJF',
  linkedin: 'https://www.linkedin.com/in/piero-jesus-flores-lopez/',
  pdf: '/cv/Piero-Flores-CV.pdf',
};

export const experience = [
  {
    title: 'Head of AI & Automation', company: 'Elevate AI', location: 'Solihull, UK',
    period: 'Nov 2026 – Present',
    work: 'I lead technical delivery for AI and automation projects, from working out which decisions need a human reviewer to keeping services running after launch. I’m also leading the move to company-managed infrastructure and built export and cutover tools for an internal sales system.',
  },
  {
    title: 'AI Automation Engineer', company: 'Elevate AI', location: 'Solihull, UK',
    period: 'Sep 2026 – Oct 2026',
    work: 'I rebuilt an n8n workflow as a TypeScript service that matches incoming purchase orders to jobs. We ran it alongside the manual process in production, so staff could compare decisions before approving changes. I shipped 12 releases in two weeks, with around 1,000 Vitest and Playwright tests.',
    link: ['Order matching', projectHref('purchase-orders')],
  },
  {
    title: 'Full-Stack Software Engineer', company: 'Bora Hotel Iquitos', location: 'Iquitos, Peru (remote)',
    period: 'Nov 2025 – Sep 2026',
    work: 'As the sole engineer, I replaced paper and spreadsheets with one system for reservations, payments and shift handovers. I connected card payments to bank reconciliation and deployed an AI assistant that checks availability and looks up procedures in Spanish.',
    link: ['Hotel operations', projectHref('bora-pms')],
  },
  {
    title: 'Automation Engineer', company: 'Argos Energy Services', location: 'Mexico',
    period: 'Oct 2024 – Oct 2025',
    work: 'I wrote VBA and Python tools that cut the time to prepare a SolidWorks drawing pack from hours to minutes. I also logged CAN messages in C and reconstructed the command sequence to control an industrial motor drive from an Arduino.',
    link: ['Drawing automation', '/blog/solidworks-drawing-automation/'],
  },
  {
    title: 'Mechanical Design Intern', company: 'Alfa Soldadura', location: 'Mexico',
    period: '2022',
    work: 'I prepared SolidWorks models, assembly drawings and manufacturing documentation for welding equipment.',
  },
  {
    title: 'Engineering Intern', company: 'Argos Energy Services', location: 'Mexico',
    period: 'Dec 2020 – Mar 2021',
    work: 'I revised CAD models and drawings for oilfield tools, coordinated sourcing with suppliers in Mexico and the US, and supported quality testing.',
  },
];

export const education = [
  {
    title: 'MSc in Robotics', company: 'University of Birmingham', location: 'UK',
    period: 'Sep 2025 – Sep 2026',
    work: 'For my individual thesis I designed a laser inspection system for steel cylinders and wrote its Python measurement pipeline. My team projects included physical robot manipulation and terrain mapping in Webots.',
    link: ['Atelier · Optical metrology thesis', projectHref('atelier-metrology')],
  },
  {
    title: 'BSc in Mechatronics Engineering', company: 'Tecnológico de Monterrey', location: 'Mexico',
    period: 'Aug 2019 – Jun 2024',
    work: 'I studied abroad at Hochschule Offenburg, Universitat de Barcelona and Università di Genova. For the FrED initiative with MIT, I integrated an xArm 6 into a working assembly station.',
    link: ['FrED Factory', projectHref('fred-factory')],
  },
];

export const skills = [
  ['AI & software', 'TypeScript, Node.js, Python, PHP, Laravel, React, Claude API, MCP, hybrid retrieval, PostgreSQL, pgvector, MySQL'],
  ['Robotics & perception', 'C, C++, ROS 2, OpenCV, RealSense, LiDAR, sensor fusion, Webots, Gazebo, RoboDK, MATLAB and Simulink'],
  ['Industrial automation', 'Siemens TIA Portal, Ladder Logic, PLC and HMI integration, xArm SDK, CAN bus, Arduino, industrial Ethernet'],
  ['Mechanical design & metrology', 'SolidWorks (CSWP and CSWA), optical triangulation, uncertainty analysis, Monte Carlo simulation, Gage R&R'],
  ['Testing & delivery', 'pytest, Vitest, Playwright, GitHub Actions, Docker Compose, Linux'],
];
