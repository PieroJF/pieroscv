import type { ImageMetadata } from 'astro';
import trajectory from '../assets/projects/qarm/trajectory-3d.png';
import qarm from '../assets/projects/qarm/banana.jpg';
import lab from '../assets/projects/qarm/lab.jpg';
import grasp from '../assets/projects/qarm/grasp.jpg';
import reconstruction from '../assets/projects/atelier/fig_SIM1_cloud_reconstruction.png';
import fidelity from '../assets/projects/atelier/fig_F10_scanner_fidelity.png';
import geometry from '../assets/projects/atelier/fig_F2_triangulation_geometry.png';
import pipeline from '../assets/projects/atelier/fig_F4_pipeline.png';
import hillside from '../assets/projects/moose/hillside.jpg';
import trees from '../assets/projects/moose/trees.jpg';
import lidar from '../assets/projects/moose/lidar.jpg';
import cell from '../assets/projects/fred-factory/station-photo.png';
import fiab from '../assets/projects/robodk/cell.png';
import simulation from '../assets/projects/robodk/hero.gif';
import stage from '../assets/projects/robodk/stage.png';
import parts from '../assets/projects/robodk/parts.png';
import table from '../assets/projects/robodk/cad-iso.png';
import map from '../assets/projects/lattice/obstacle-map.png';
import moose from '../assets/projects/moose/architecture.png';
import rig from '../assets/projects/argos/rig-photo.jpg';

export const topics = ['AI & automation', 'Robotics', 'Software', 'Open source'] as const;
export type ProjectImage = { src: ImageMetadata; alt: string };
export type Project = {
  slug: string;
  title: string;
  category: typeof topics[number];
  period: string;
  context: string;
  summary: string;
  detail: string;
  stack: string[];
  repo?: string;
  links?: [string, string][];
  image?: ProjectImage;
  gallery?: ProjectImage[];
  animation?: ImageMetadata;
  featured?: boolean;
};

export const projects: Project[] = [
  {
    slug: 'qarm-fruit-sorting', title: 'Fruit sorting with a Quanser QArm',
    category: 'Robotics', period: '2025–26', context: 'University of Birmingham', featured: true,
    summary: 'Our first grasp missed by 44.8 mm. I worked on wrist camera calibration and tuned the detector. Our team demonstrated the arm sorting 14 pieces of fruit into three baskets.',
    detail: 'After we switched to a chessboard, I debugged corner ordering and camera pose, and tightened the check that the arm had settled. I also added offline voice control. The 0.0002 mm result measures the numerical inverse-to-forward kinematics round trip. The video shows the physical grasp.',
    stack: ['Python', 'OpenCV', 'RealSense D415', 'Vosk'],
    repo: 'Robot-qarm-fruit-sorting',
    links: [['Watch the demo', 'https://www.youtube.com/watch?v=Ie2_2Y-FOgI'], ['Calibration notes', '/blog/qarm-camera-calibration-debugging/'], ['Quanser showcase', 'https://github.com/quanser/Quanser_Academic_Resources/tree/dev-windows/8_user_content/1_education/University%20of%20Birmingham_Applied%20Robotics_PieroFlores_QArm_FruitSorting']],
    image: { src: qarm, alt: 'The Quanser QArm lifts a banana from the sorting table in our Birmingham lab.' },
    gallery: [
      { src: lab, alt: 'The complete arm and the wrist camera feed during a pick.' },
      { src: grasp, alt: 'The gripper lifts a tomato clear of the other fruit.' },
      { src: trajectory, alt: 'Paths of the robot gripper to three baskets during a sorting cycle.' },
    ],
  },
  {
    slug: 'robodk-fiab', title: 'Four cobots assembling an XY stage',
    category: 'Robotics', period: '2025–26', context: 'RoboDK simulation', featured: true,
    summary: 'I designed a motorised XY stage and simulated its assembly with four ABB GoFa cobots. Two arms place the layers while the other pair handles screws and motor mounts.',
    detail: 'I organised 66 taught targets around the tools and fixtures and programmed the sequence in Python. To check the station geometry, I compared my parser with the RoboDK API. They agreed on all 146 items and matched 131 pose matrices bit for bit.',
    stack: ['RoboDK', 'Python', 'SolidWorks'], repo: 'fiab-assembly-cell-original',
    links: [['View the animation', 'https://github.com/PieroJF/fiab-assembly-cell-original/blob/master/media/hero.gif']],
    image: { src: fiab, alt: 'RoboDK simulation of four ABB GoFa arms assembling an XY stage at two stations fed by conveyors.' },
    animation: simulation,
    gallery: [
      { src: stage, alt: 'The assembled XY stage in RoboDK. The blue motors drive the two perpendicular axes.' },
      { src: table, alt: 'Exploded CAD view of the two stacked axes of my motorised stage.' },
      { src: parts, alt: 'The three layers, ball screw, motor and bearing mounts, and fixtures used in the simulation.' },
    ],
  },
  {
    slug: 'atelier-metrology', title: 'Laser inspection of steel cylinders',
    category: 'Robotics', period: '2026', context: 'MSc thesis, design and simulation', featured: true,
    summary: 'How close can a measurement be to a tolerance limit before the decision becomes uncertain? I designed a laser inspection machine and wrote its measurement pipeline.',
    detail: 'For a 254 µm part tolerance, I set a design target of 25 µm expanded uncertainty. I modelled the assembly in SolidWorks, replayed its motion in ROS 2 and compared three mesh resolutions. Refining the mesh reduced the mean absolute diameter error from 143 to 1.8 µm across four sections. Physical validation is still open.',
    stack: ['Python', 'SolidWorks', 'ROS 2', 'Gazebo', 'pytest'],
    repo: 'Atelier-Project---Optical-metrology-3D-laser-scanning',
    image: { src: reconstruction, alt: 'MSc thesis simulation, SIM1. A single revolution of the simulated laser scan reconstructs a section of the cylinder. The plots compare the radial profile with the reference and magnify the residual by 100.' },
    gallery: [
      { src: geometry, alt: 'MSc thesis, Figure 2 (p. 12). Laser triangulation geometry and separation of spindle motion from part form error.' },
      { src: pipeline, alt: 'MSc thesis, Figure 4 (p. 14). Simulated laser profile, reconstructed cross-section and residuals from the fitted circle.' },
      { src: fidelity, alt: 'MSc thesis, Figure 10. Refining the simulation mesh reduced the mean absolute diameter error from 143 to 1.8 µm across four sections. The RMS distance from the points to the mesh stayed at 2.5 µm.' },
    ],
    links: [['Explore Atelier', '/projects/atelier-metrology/'], ['Primer', 'https://github.com/PieroJF/Atelier-Project---Optical-metrology-3D-laser-scanning/blob/main/docs/uncertainty-primer.md']],
  },
  {
    slug: 'moose-navigation', title: 'Terrain mapping for a Clearpath Moose',
    category: 'Robotics', period: '2025–26', context: 'Webots simulation', featured: true,
    summary: 'A clear route on a flat map can still cross a dangerous slope. I built a C pipeline that turns LiDAR scans into terrain costs for our team’s path planner.',
    detail: 'I registered scans and mapped slope and roughness onto a 200 × 200 elevation grid. The team processed over 4,735 scans and 800,000 points in Webots. I co-wrote the six-state extended Kalman filter. A teammate built the slope-aware A* planner.',
    stack: ['C', 'LiDAR', 'ICP', 'EKF', 'Webots'],
    repo: 'Autonomous-Navigation-and-3D-Mapping-for-Grass-Cutting-Robots-on-Inclined-Terrains',
    links: [['Explore the 3D map', '/projects/clearpath-moose/']],
    image: { src: hillside, alt: 'The eight-wheeled Clearpath Moose on a slope in our Webots simulation.' },
    gallery: [
      { src: trees, alt: 'The simulated Moose approaches trees on uneven terrain.' },
      { src: lidar, alt: 'LiDAR point cloud of the simulated terrain after five minutes of scanning.' },
      { src: moose, alt: 'Our team diagram showing how the filter and mapping pipeline supply terrain data to navigation.' },
    ],
  },
  {
    slug: 'fred-factory', title: 'FrED Factory assembly station',
    category: 'Robotics', period: '2023', context: 'Tecnológico de Monterrey with MIT', featured: true,
    summary: 'I programmed an xArm 6 to assemble the base of a fibre extruder, exchange signals with a Siemens PLC and present six positions for camera inspection.',
    detail: 'My logs on the physical cell showed 125.9 s for the first assembly phase and 118.7 s for the second. The first ran 5.9 s over target. Including operator waits, the full run took 503.3 s. Our separate Plant Simulation model estimated 41 units per hour.',
    stack: ['Python', 'xArm 6', 'Siemens S7-1200', 'Datalogic'],
    repo: 'Fred-Factory-xArm-robot-assembly-line',
    links: [['Watch the cell', 'https://youtu.be/r6A4-Nst3AQ'], ['Station design', '/blog/fred-factory-station-design/']],
    image: { src: cell, alt: 'The xArm 6, gripper, conveyor and control panel on our FrED assembly bench.' },
  },
  {
    slug: 'purchase-orders', title: 'Matching purchase orders to jobs',
    category: 'AI & automation', period: '2026', context: 'Elevate AI', featured: true,
    summary: 'When a purchase order arrives by email, does it belong to an existing job? I built a service that checks the match and sends a proposal to a reviewer.',
    detail: 'I rebuilt the n8n workflow in TypeScript. A language model extracts the order details. If the match is unclear, the order stays in the queue with a reason. Staff approve any change. We ran the service alongside the manual process in production from October 2026.',
    stack: ['TypeScript', 'Node.js', 'Vitest', 'Playwright'],
  },
  {
    slug: 'hotel-ai-chatbot', title: 'An AI assistant for hotel staff',
    category: 'AI & automation', period: '2026', context: 'Bora Hotel Iquitos', featured: true,
    summary: 'I built a Spanish-language assistant for reception staff. It can check live room availability, look up hotel procedures and propose a reservation change.',
    detail: 'I combined Spanish full-text search with vector retrieval, merging both rankings before passing the relevant passages to Claude. The assistant queries the booking system for live data. An authorised employee must confirm a proposed change before it takes effect.',
    stack: ['Claude API', 'Laravel', 'PostgreSQL', 'pgvector'],
    links: [['Booking system', '#bora-pms']],
  },
  {
    slug: 'bora-pms', title: 'Hotel reservations and shift handover',
    category: 'Software', period: '2025–26', context: 'Bora Hotel Iquitos',
    summary: 'I replaced paper and spreadsheets with one system for reception, administration and management. Staff can follow a stay from the first enquiry to the final payment.',
    detail: 'As the sole engineer, I linked card payments to bank records using authorisation code, amount and date. Discrepancies stay visible for review. I also moved document processing into a queue so staff can keep checking guests in and confirm the extracted details later.',
    stack: ['PHP', 'JavaScript', 'MySQL', 'OpenPay', 'WhatsApp'],
  },
  {
    slug: 'drive-control', title: 'Controlling an industrial motor drive',
    category: 'AI & automation', period: '2024–25', context: 'Argos Energy Services',
    summary: 'The manufacturer described individual CAN bytes, but the motor still needed a precise sequence of commands. I wrote a data logger and compared the traffic with the documentation.',
    detail: 'I used a second Arduino to record the exchange, reconstructed the order of the messages and reproduced the sequence on the bench. That let me control the drive directly from an Arduino.',
    stack: ['C', 'Arduino', 'CAN'],
    links: [['Read the bench notes', '/blog/argos-can-reverse-engineering/']],
    image: { src: rig, alt: 'Arduino and industrial drive wired together on the test bench.' },
  },
  {
    slug: 'drawing-automation', title: 'From SolidWorks assemblies to drawing packs',
    category: 'AI & automation', period: '2024–25', context: 'Argos Energy Services',
    summary: 'I automated the repeated steps in preparing manufacturing drawings, cutting the time for a full assembly pack from hours to minutes.',
    detail: 'I wrote scripts to create views, fill in part data and populate bills of materials, then added batch export for print-ready A3 and A4 PDFs.',
    stack: ['SolidWorks', 'VBA', 'Python', 'COM'],
    links: [['How the scripts work', '/blog/solidworks-drawing-automation/']],
  },
  {
    slug: 'workflow-recovery', title: 'Recovering interrupted agent jobs',
    category: 'Open source', period: '2026', context: 'Claude Workflow Resilience',
    summary: 'A stopped reviewer and a clean review could both return zero findings. I added checks for missing output and a way to resume work without losing valid files.',
    detail: 'I recorded each requested unit and checked its output against SHA-256 markers. In three controlled recovery drills the workflow preserved all valid files. The baseline lost work in each drill.',
    stack: ['Claude Code', 'Bash', 'SHA-256'], repo: 'claude-workflow-resilience',
  },
  {
    slug: 'closed-title', title: 'Closing the right Claude Code session',
    category: 'Open source', period: '2026', context: 'Closed Title',
    summary: 'I built a TypeScript plugin with an MCP tool and a slash command for naming and closing sessions.',
    detail: 'The plugin waits for the reply to finish, verifies the rename and checks the active session again. I wrote 52 test cases for title selection, switching sessions, competing requests and failed renames.',
    stack: ['TypeScript', 'MCP', 'Claude Code'], repo: 'closed-title',
  },
  {
    slug: 'lattice-planning', title: 'Comparing A*, RRT and PRM',
    category: 'Robotics', period: '2026', context: 'Individual planning study',
    summary: 'I implemented three motion planners for a differential-drive robot, generated trajectories and exported paths for use with ROS 2 Nav2.',
    detail: 'While documenting the experiment, I found that an inconsistent map scale invalidated part of the comparison. I also found cases where the angular velocity exceeded its nominal limit. The write-up explains what each result can support.',
    stack: ['Python', 'A*', 'RRT', 'PRM'], repo: 'lattice-motion-planning-ros2',
    links: [['Read the comparison', '/blog/lattice-planning-comparison/']],
    image: { src: map, alt: 'Start, goal and five rectangular obstacles on the motion planning test map.' },
  },
  {
    slug: 'hotel-saas', title: 'A booking platform for multiple hotels',
    category: 'Software', period: '2026', context: 'Product development',
    summary: 'I redesigned the single-hotel workflow so multiple properties can manage their own reservations, guest records and invoicing.',
    detail: 'I built tools to transfer and check existing records while keeping each hotel’s data separate. A documented full test run passed 1,472 tests.',
    stack: ['Laravel', 'Livewire', 'PostgreSQL', 'Docker'],
  },
  {
    slug: 'retail', title: 'Retail checkout and inventory',
    category: 'Software', period: '2026', context: 'Independent client work',
    summary: 'A salesperson can prepare an order while a cashier takes payment and a warehouse colleague handles stock. I built a point-of-sale system around those handovers.',
    detail: 'I added barcode intake by phone or scanner, tracked which price applied to each sale and separated checkout from electronic invoicing so staff can follow up a rejected invoice.',
    stack: ['Laravel', 'PostgreSQL', 'Redis', 'Playwright'],
  },
  {
    slug: 'execution', title: 'Resuming a plan across coding agents',
    category: 'Open source', period: '2026', context: 'FIWB',
    summary: 'I built a workflow that orders tasks by dependency, records progress in Git and pauses for decisions that need explicit approval.',
    detail: 'A seven-task test plan exercised 23 agent dispatches. Five tasks ran in order and two paused for a decision. I also checked that both Claude Code and Codex CLI could discover the workflow.',
    stack: ['Claude Code', 'Codex', 'Bash', 'PowerShell'], repo: 'fuck-it-we-ball',
  },
  {
    slug: 'forging-skill', title: 'Catching contradictions in a design brief',
    category: 'Open source', period: '2026', context: 'Forging',
    summary: 'I built a review step to catch conflicting requirements before a coding agent starts an implementation plan.',
    detail: 'The original multiple-choice test gave away the expected answer. I replaced it with open-ended scenarios. The tool handled all four cases, including the contradiction missed by the baseline.',
    stack: ['Claude Code', 'Behaviour tests'], repo: 'forging-skill',
  },
  {
    slug: 'academic-tools', title: 'Checking reports against a rubric',
    category: 'Open source', period: '2026', context: 'Dr. Joe and Dr. Pavlov',
    summary: 'I built two feedback tools that ask for the assessment criteria and distinguish a verified source from a citation they could not check.',
    detail: 'I wrote Python contract tests for both tools. One handles coursework and revisions. The other requires the official rubric before assigning a dissertation mark.',
    stack: ['Python', 'Claude Code', 'Codex'],
    links: [['Dr. Joe on GitHub', 'https://github.com/PieroJF/dr-joe'], ['Dr. Pavlov on GitHub', 'https://github.com/PieroJF/dr-pavlov']],
  },
  {
    slug: 'panoptes', title: 'An offline workout tracker',
    category: 'Software', period: '2026', context: 'Panoptes',
    summary: 'I built a mobile workout tracker in a single HTML file. It shows the day’s exercises and keeps the week’s progress on the device.',
    detail: 'I used local storage so the tracker works without an account. Starting a new week resets the record. The app is about 33 kB and needs no build step.',
    stack: ['HTML', 'CSS', 'JavaScript'], repo: 'panoptes',
  },
];
