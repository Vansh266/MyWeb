import type { DiaryPage } from '../types/portfolio';

export const PORTFOLIO_OWNER = {
  name: 'VANSH',
  greeting: "Hello, I'm Vansh.",
  tagline: 'Welcome to my little corner of the world.',
  role: 'Creative Developer & Builder',
  email: 'vansh@example.com',
};

/**
 * Diary Pages
 * -----------
 * Page 0 is CONTENTS (primary navigation).
 * Pages 1..5 end with About Me and contact details.
 */
export const DIARY_PAGES: DiaryPage[] = [
  {
    id: 'contents',
    kind: 'toc',
    title: 'CONTENTS',
    subtitle: 'VANSH — MY JOURNEY, IDEAS & CREATIONS',
    summary:
      'Select any chapter below to jump directly to that page, or use the arrows to turn pages.',
  },
  {
    id: 'projects',
    kind: 'projects',
    numberLabel: '01',
    title: 'Projects',
    subtitle: 'Selected Builds & Experiments',
    summary: 'A curated collection of interactive web, 3D, and software projects.',
    projects: [
      {
        title: 'A World of My Own (3D Portfolio)',
        description:
          'An immersive Studio Ghibli-inspired 3D room with a time- and weather-reactive window view, scroll-driven camera, and interactive diary.',
        role: 'Creator, 3D Scene Architect & Frontend Engineer',
        technologies: ['React', 'Three.js', 'React Three Fiber', 'TypeScript', 'Zustand'],
        githubUrl: 'https://github.com',
        liveUrl: 'https://example.com',
      },
      {
        title: 'Painterly Shader Sketchbook',
        description:
          'Custom GLSL experiments exploring drifting cumulus clouds, wind-driven cloth, and stylized sunlight.',
        role: 'Graphics & Shader Developer',
        technologies: ['GLSL', 'WebGL', 'Three.js'],
        githubUrl: 'https://github.com',
      },
    ],
  },
  {
    id: 'experience',
    kind: 'experience',
    numberLabel: '02',
    title: 'Experience',
    subtitle: 'Leadership, Teams & Activities',
    summary: 'Roles where I built products, mentored peers, and collaborated with teams.',
    entries: [
      {
        title: 'Technical Lead / Builder',
        organization: 'College Tech & Design Collective',
        period: '2025 — Present',
        description:
          'Led frontend and interactive web workshops, coordinated student project teams, and shipped campus web tools.',
      },
      {
        title: 'Open Source & Hackathon Contributor',
        organization: 'Community Projects',
        period: '2024 — Present',
        description:
          'Collaborated in fast-paced team sprints to prototype creative web apps and accessible UI components.',
      },
    ],
  },
  {
    id: 'achievements',
    kind: 'achievements',
    numberLabel: '03',
    title: 'Achievements',
    subtitle: 'Competitions & Recognitions',
    summary: 'Milestones and recognitions earned along the way.',
    entries: [
      {
        title: 'Hackathon Finalist — Creative Web Track',
        period: '2025',
        description: 'Recognized for crafting an interactive 3D storytelling prototype.',
      },
      {
        title: 'Best UI / Experience Mention',
        period: '2024',
        description: 'Awarded for accessible, responsive design and smooth micro-interactions.',
      },
    ],
  },
  {
    id: 'skills',
    kind: 'skills',
    numberLabel: '04',
    title: 'Skills & Tools',
    subtitle: 'Languages, Frameworks & Craft',
    summary: 'Technologies and creative tools I use to bring ideas to life.',
    skillGroups: [
      {
        category: 'Languages',
        items: ['TypeScript', 'JavaScript', 'Python', 'HTML / CSS', 'GLSL'],
      },
      {
        category: 'Frameworks & 3D',
        items: ['React', 'Three.js', 'React Three Fiber', 'Drei', 'Vite', 'Zustand'],
      },
      {
        category: 'Design & Creative',
        items: ['Blender', 'Figma', 'UI/UX Prototyping', 'Accessibility (WCAG)'],
      },
    ],
  },
  {
    id: 'about',
    kind: 'about',
    numberLabel: '05',
    title: 'About Me',
    subtitle: 'Curiosity, Craft & Exploration',
    summary:
      "Hi, I'm Vansh. I love building peaceful, tactile digital spaces that blend engineering with art—turning browsers into places you want to explore.",
    highlights: [
      'Passionate about 3D web graphics, painterly aesthetics, and thoughtful interaction design.',
      'Enjoy learning shaders, procedural environments, and accessible frontend architecture.',
      'Always tinkering with new ideas in my sketchbook and turning them into real tools.',
    ],
    contacts: [
      {
        label: 'Email',
        value: PORTFOLIO_OWNER.email,
        href: `mailto:${PORTFOLIO_OWNER.email}`,
      },
      {
        label: 'GitHub',
        value: 'github.com/vansh',
        href: 'https://github.com',
      },
      {
        label: 'LinkedIn',
        value: 'linkedin.com/in/vansh',
        href: 'https://linkedin.com',
      },
    ],
  },
];
