import type { DeskItemConfig } from '../types/portfolio';

export const diaryPlacement = {
  x: -1.49, z: .595, scale: .61,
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
    position: [-1.19, 0, -.59],
    rotation: [0, -.38, 0],
    scale: 1.44,
    enabled: true,
    interactive: true,
  },
  {
    id: 'desk-clock',
    type: 'clock',
    label: 'Desk Clock',
    description: 'Switch lighting while keeping local time.',
    position: [-.265, 0, .115],
    rotation: [0, 0, 0],
    scale: .75,
    enabled: true,
    interactive: true,
  },
  {
    id: 'project-ideas-papers',
    type: 'papers',
    label: 'Project Ideas & Notes',
    description: 'Scattered notes: "Project Ideas", "Experiments", and "Things to Build".',
    position: [-.965, 0, .64],
    rotation: [0, .22, 0],
    scale: .74,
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
