import type { DeskItemConfig } from '../types/portfolio';

export const diaryPlacement = {
  desktop: { z: .36, scale: .88 },
  compact: { z: .35, scale: .78 },
};

/**
 * Modular Desk Items Registry
 * ---------------------------
 * Add, remove, reposition, or toggle `enabled` / `interactive` for any desk object.
 */
export const DESK_ITEMS: DeskItemConfig[] = [
  {
    id: 'desk-lamp',
    type: 'lamp',
    label: 'Desk Lamp',
    description: 'Click to switch warm desk lighting on or off.',
    position: [1.5, 0, -.29],
    compact: { position: [.56, 0, -1.08], scale: .71 },
    rotation: [0, -.38, 0],
    scale: .91,
    enabled: true,
    interactive: true,
  },
  {
    id: 'desk-clock',
    type: 'clock',
    label: 'Desk Clock',
    description: 'Switch lighting while keeping local time.',
    position: [.735, 0, -.59],
    compact: { position: [.16, 0, -.37], scale: .77 },
    rotation: [0, 0, 0],
    scale: .86,
    enabled: true,
    interactive: true,
  },
  {
    id: 'project-ideas-papers',
    type: 'papers',
    label: 'Project Ideas & Notes',
    description: 'Scattered notes: "Project Ideas", "Experiments", and "Things to Build".',
    position: [-.95, 0, .36],
    compact: { position: [-.49, 0, .31], scale: .62 },
    rotation: [0, .22, 0],
    scale: 1.3,
    enabled: true,
    interactive: true,
    details: {
      title: 'Project Ideas • Experiments • Things to Build',
      items: [
        'Project Ideas — Interactive WebGL room with live weather & ambient soundscapes',
        'Experiments — Painterly Ghibli-inspired GLSL foliage & cloud shaders',
        'Things to Build — Keyboard-first spatial storytelling toolkit',
        'Sketchbook — Procedural botanicals and cozy desk miniatures',
      ],
    },
  },
];
