import type { DeskItemConfig } from '../types/portfolio';

export const diaryPlacement = {
  desktop: { z: .2, scale: 1 },
  compact: { z: .18, scale: .87 },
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
    position: [.93, 0, -.38],
    compact: { position: [.29, 0, -.61], scale: .9 },
    rotation: [0, -.38, 0],
    scale: 1,
    enabled: true,
    interactive: true,
  },
  {
    id: 'desk-clock',
    type: 'clock',
    label: 'Desk Clock',
    description: 'Switch between morning and night, or return to local time.',
    position: [0, 0, -.59],
    compact: { position: [-.065, 0, -.44], scale: .72 },
    rotation: [0, 0, 0],
    scale: 1,
    enabled: true,
    interactive: true,
  },
  {
    id: 'project-ideas-papers',
    type: 'papers',
    label: 'Project Ideas & Notes',
    description: 'Scattered notes: "Project Ideas", "Experiments", and "Things to Build".',
    position: [-1.66, 0, -.41],
    compact: { position: [-.595, 0, -.58], scale: 1.02 },
    rotation: [0, .22, 0],
    scale: 1.75,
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

// Anchor the stack to the left frustum edge even on wider tablets.
export function arrangeItem(base: DeskItemConfig, compact: boolean, aspect: number, scale: number): DeskItemConfig {
  const item = compact && base.compact ? { ...base, ...base.compact } : base;
  if (base.type !== 'papers') return item;
  const [x, y, z] = item.position;
  const reference = compact ? .46 / .65 : 16 / 9;
  const edge = x - (aspect / scale - reference) * (compact ? .89 : 1.06);
  return { ...item, position: [Math.max(-3 / scale, edge), y, z] };
}
