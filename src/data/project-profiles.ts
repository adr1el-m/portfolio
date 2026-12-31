import type { ProjectProof } from '@/types';
import { cheezcribe } from './cheezcribe';

/**
 * Evidence-oriented details that supplement the DOM-authored project cards.
 * Keep claims concise and traceable to a project repository, demo, or honor.
 */
const profiles: Record<string, ProjectProof> = {
  'sagapsat pass console': {
    award: { title: '1 of 3 winners', event: 'Velxio × DFRobot Hackathon · 94 entries from 22 countries' },
    contribution: 'I adapted the circuit in Velxio and wrote the ESP32 firmware and Python USB bridge. I tracked radio and computer activity separately so stale readings clear from the display.',
    implementation: 'The FireBeetle 2 ESP32-E and 128×64 OLED cost $23.80 at contest prices. Two buttons switch between replay, results, a simulated dropout, and live USB input. I verified the replay and serial input in Velxio. Testing the physical USB connection is still pending.',
    role: 'Solo developer · Circuit design, ESP32 firmware and Python USB telemetry bridge',
    teamLabel: 'Solo developer', team: 'Adriel Magalona',
    timeframe: 'Nov–Dec 2026',
    constraints: 'Provide a low-cost ($23.80) read-only bench display that separates RF freshness from host heartbeat freshness and replays a real Meteor-M2-3 pass in the browser.',
    outcome: 'Winner (1 of 3) out of 94 global submissions from 22 countries in the Velxio × DFRobot Hackathon.',
    architecture: 'DFRobot FireBeetle 2 ESP32-E · Gravity 128×64 I²C OLED (SSD1306) · STEP/MODE buttons · Arduino C++ firmware · Python pyserial station bridge',
    evidence: [
      { label: 'Velxio hackathon win', href: '/honors/2026/velxio-dfrobot-hackathon-winner' },
      { label: 'Interactive simulation', href: 'https://velxio.dev/project/22e027de-fa9a-47af-8a02-b43dc329cc0c' },
      { label: 'Hackathon page', href: 'https://velxio.dev/hackathon/2026-11' },
    ],
  },
  'dead channel': {
    contribution: 'I wired the console and built seven games for the element14 Halloween Hackathon. In Please Hold, you turn a dial to find a caller, punch in the extension from the LCD and steer the joystick to the right destination. When the red LED lights up, let go of the button or the operator hears you.',
    implementation: 'The browser runs the game. A Python service on the Raspberry Pi 5 talks to three boards over USB. The ESP32 handles the controls, lights and buzzer, the Nano reads the keypad, and the Uno drives the LCD and caller counter. When pressing 1, 2, 3, 4 produced D, C, B, #, I remapped the keypad rows and columns in firmware. The browser edition uses keyboard and touch controls.',
    liveLabel: 'Play in browser',
    imageAlts: [
      'Dead Channel console with Raspberry Pi, keypad, joystick and displays wired together on a desk',
      'Please Hold switchboard showing a clue from the woman in the rain and six possible destinations',
      'The Arduino Uno next to the keypad and LCD showing the Ghost Flight start prompt',
      'Gravekeeper gameplay with a lantern lighting the path through a cemetery',
      'Close-up of the breadboard with three warning lights, a buzzer and the joystick',
      'The browser connects to a Raspberry Pi over Wi-Fi. Three USB links connect the Pi to the ESP32, Uno and Nano.',
    ],
    role: 'Solo developer · Game design, electronics and firmware',
    teamLabel: 'Solo developer', team: 'Adriel Magalona',
    timeframe: 'Oct–Nov 2026',
    constraints: 'Make seven games work on one physical console and let visitors play the same games without hardware.',
    outcome: 'Published all seven games with keyboard and touch controls. All 30 automated tests passed, including a simulated six-call shift.',
    architecture: 'JavaScript Canvas games · Raspberry Pi 5 with a Python USB bridge · ESP32 controls · Arduino Nano keypad · Arduino Uno displays',
    evidence: [
      { label: 'Console demo', href: 'https://www.youtube.com/watch?v=SvPWkanHUFM' },
      { label: 'element14 write-up', href: 'https://community.element14.com/challenges-projects/halloween/a/projects/PR193/dead-channel-a-seven-game-halloween-arcade-brought-to-life' },
      { label: 'Build guide', href: 'https://github.com/adr1el-m/dead-channel/blob/main/documentation/BUILD-GUIDE.md' },
      { label: 'Fritzing diagrams', href: 'https://github.com/adr1el-m/dead-channel/tree/main/documentation/fritzing' },
    ],
  },
  paperazzi: {
    award: { title: 'Best in Pitching', event: 'AppCon 2026 · 3rd overall out of 11 teams' },
    contribution: 'I built and tested the Flutter scanning pipeline, integrated Apple Vision on iOS, and wrote the code that converts drawings into editable vectors.',
    implementation: 'Paperazzi reads text on the device and shows each field beside the part of the scan it came from. Reviewers can correct a value, set a drawing’s scale, and export editable DXF or SVG files. Records export to CSV, JSON, or PDF. The browser demo uses a server-side vision proxy.',
    role: 'Flutter pipeline, iOS Apple Vision integration, drawing vectorizer, and tests',
    team: 'Team Cheezcribe · AppCon 2026',
    members: cheezcribe,
    teamSlide: {
      src: '/images/projects/paperazzi/team.webp',
      centers: [272, 616, 958, 1300, 1645], width: 1920, diameter: 214,
    },
    timeframe: 'September 2026',
    constraints: 'Extract useful records and drawing geometry from aging documents while keeping each field available for source-linked human review.',
    outcome: 'Best in Pitching and 3rd overall among 11 AppCon 2026 teams.',
    architecture: 'Flutter client · Apple Vision and ML Kit OCR · human review · JSON, CSV, SVG, DXF, and PDF exports · web vision proxy',
    evidence: [
      { label: 'AppCon award', href: '/honors/2026/appcon-2026-best-in-pitching' },
      { label: 'Source repository', href: 'https://github.com/adr1el-m/cheezcribe' },
      { label: 'Browser demo', href: 'https://paperazzi-appcon.vercel.app/app/' },
    ],
  },
  'online document request system': {
    contribution: 'I built both sides of the request system, from the forms students fill out to the dashboard staff use to update each request.',
    role: 'Full-stack implementation', teamLabel: 'School', team: 'University of Makati', timeframe: 'Grade 12',
    constraints: 'Replace manual request coordination with a trackable student-and-staff flow.',
    outcome: 'Delivered authentication, request tracking, status updates, and admin controls.',
    architecture: 'PHP application · MySQL data layer · browser-based admin and student workflows',
    evidence: [{ label: 'Source repository', href: 'https://github.com/adr1el-m/Online-Document-Request-System' }],
    caseStudyUrl: '/case-studies/odrs',
  },
  worksight: {
    award: { title: '3rd place in Future of Work', event: 'BPI DataWave 2025' },
    contribution: 'I designed the workflow for reviewing burnout risk and pitched our prototype to the judges.',
    role: 'Product narrative, workflow design, and competition pitch', team: '4Sight · hackathon team', timeframe: '2025',
    constraints: 'Make burnout risk legible from behavioral and organizational signals without reducing people to a single metric.',
    outcome: '3rd place in BPI DataWave 2025, Future of Work category.',
    architecture: 'Next.js App Router · TypeScript · Supabase/PostgreSQL · analytics workflows',
    evidence: [{ label: 'Source repository', href: 'https://github.com/4sightorg/worksight' }],
    caseStudyUrl: '/case-studies/worksight',
  },
  genesync: {
    role: 'Group 5 contributor', team: 'Group 5 · presentation project', timeframeLabel: 'Context', timeframe: 'Bioinformatics class project',
    constraints: 'Make global sequence alignment explainable while preserving the Needleman–Wunsch workflow.',
    outcome: 'Interactive sequence validation, scoring, traceback, identity analysis, and hotspot visualization.',
    architecture: 'SwiftUI client · dynamic-programming alignment engine · FASTA-aware input handling',
    evidence: [{ label: 'Demo video', href: 'https://www.youtube.com/watch?v=tuJthrRh8Ik' }, { label: 'Source repository', href: 'https://github.com/adr1el-m/gene-sync' }],
    caseStudyUrl: '/case-studies/genesync',
  },
  dokq: {
    role: 'Team contributor', team: '4Sight · DLSU HackerCup team', timeframeLabel: 'Event', timeframe: 'DLSU HackerCup 2025',
    constraints: 'Reduce clinic queue friction for both patients and providers.',
    outcome: 'Patient and provider workflows for booking, queue visibility, and operational coordination.',
    architecture: 'React/Vite · TypeScript · Node/Express · Firebase services',
    evidence: [{ label: 'Live product', href: 'https://dokq.vercel.app/' }, { label: 'Source repository', href: 'https://github.com/4sightorg/dokq' }],
    caseStudyUrl: '/case-studies/dokq',
  },
  lingaplink: {
    award: { title: 'National champion', event: 'Technovation Summit 2025' },
    contribution: 'I implemented AI-assisted triage, connected it to the appointment system, and led the live demo.',
    role: 'AI triage implementation, platform unification, and live demo pitch', team: 'Carmen The ParaSight · NCR representative', timeframe: '2025',
    constraints: 'Connect triage, booking, communication, and records in a usable healthcare workflow.',
    outcome: 'National Champion at Technovation Summit 2025.',
    architecture: 'React/TypeScript · Express services · Firebase · AI-assisted triage workflows',
    evidence: [{ label: 'Source repository', href: 'https://github.com/adr1el-m/carmen-the-parasight' }],
    caseStudyUrl: '/case-studies/lingaplink',
  },
  'kita kita agentic': {
    award: { title: 'Top 5', event: 'Agentic AI Hackathon 2025' },
    role: 'Team contributor', team: 'Deansanitzy · hackathon team', timeframe: '2025',
    constraints: 'Turn personal-finance data into understandable, actionable guidance.',
    outcome: 'Top 5 at the Agentic AI Hackathon 2025.',
    architecture: 'Web client · Node/Express · Firebase · charts · agent-assisted financial workflows',
    evidence: [{ label: 'Source repository', href: 'https://github.com/adr1el-m/team-Deansanitzy-2025' }],
  },
  barangaynav: {
    role: 'Team contributor', team: 'Sparkfest project team', timeframeLabel: 'Event', timeframe: 'Sparkfest 2025',
    constraints: 'Make service requirements, costs, and timelines easier for residents to understand.',
    outcome: 'Civic-service navigation concept with transparent, guided request flows.',
    architecture: 'Angular · TypeScript · Gemini-guided assistance · responsive web UI',
    evidence: [{ label: 'Source repository', href: 'https://github.com/adr1el-m/sparkfest' }],
  },
};

function key(value: string): string {
  return value.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
}

export function getProjectProof(title: string): ProjectProof | undefined {
  return profiles[key(title)];
}
