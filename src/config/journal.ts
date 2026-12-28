import { DIARY_PAGES } from './portfolio';

type Leaf = {
  title: string;
  paragraphs: string[];
  links?: { label: string; href: string }[];
  sketch?: string;
  project?: boolean;
};

const ideas = [
  ['VECTORS', 'Explore property listings from inside each room with a 360° virtual tour.', 'Floor plan   /   Panorama   /   Property listing'],
  ['Monastery360', 'An immersive way to discover monasteries and explore their history and cultural significance.', 'Map   /   Monastery   /   Virtual visit'],
  ['KAVACH AI', 'An on-premises AI workbench for sensitive enterprise environments. Agents operate inside an air-gapped network.', 'Local data   /   Agent   /   Private workspace'],
  ['Movie Night Matcher', 'A shared space to discover films and find a movie everyone wants to watch. An idea to explore next is AI-assisted recommendations.', 'Shortlists   /   Shared picks   /   Movie night'],
  ['Dark Pattern Detection', 'A browser extension concept that flags potentially manipulative design choices and gives visitors a trust score.', 'Web page   /   Pattern check   /   Trust score'],
];

export const leaves: Leaf[] = [
  { title: 'Contents', paragraphs: [] },
  ...ideas.map(([title, description, sketch]) => ({ title, project:true, paragraphs: [description], sketch })),
  ...DIARY_PAGES.flatMap<Leaf>(page => {
    if (page.kind === 'toc') return [];
    if (page.projects) return page.projects.map(p => ({
      project: true,
      title: p.title.replace(' (3D Portfolio)', ''),
      paragraphs: [p.description, p.role, p.technologies.join(' · ')],
      links: [
        ...(p.githubUrl ? [{ label: 'GitHub', href: p.githubUrl }] : []),
        ...(p.liveUrl ? [{ label: 'Visit', href: p.liveUrl }] : []),
      ],
    }));
    return [{
      title: page.title,
      paragraphs: page.entries?.flatMap(e => [[e.title, e.organization, e.period].filter(Boolean).join(' · '), e.description])
        ?? page.skillGroups?.flatMap(g => [g.category, g.items.join(' · ')])
        ?? [page.summary, ...page.highlights ?? []],
      links: page.contacts,
    }];
  }),
];

export const reading = { lift: .8, duration: 1.52, distance: .84, turn: .55 };

export function framing(aspect: number) {
  const single = aspect < 1.07;
  const height = Math.min(.81, aspect * (single ? 1.24 : .616));
  return { single, height, width: height * .72 / .92 };
}

// Temporary pointer input is sampled by the scene, without React updates per move.
export const gesture = { drag: 0, held: false, hover: 0 };
