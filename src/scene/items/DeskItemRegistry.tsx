import { useDeskLayout } from '../deskLayout';
import { DESK_ITEMS } from '../../config/deskLayout';
import { usePortfolioStore } from '../../store/usePortfolioStore';
import type { DeskItemConfig } from '../../types/portfolio';
import { DeskClock } from './DeskClock';
import { DeskLamp } from './DeskLamp';
import { ProjectPapers } from './ProjectPapers';

function CustomDeskItem({ config }: { config: DeskItemConfig }) {
  const setInspectedItemId = usePortfolioStore((s) => s.setInspectedItemId);

  return (
    <mesh
      position={[config.position[0], config.position[1] + 0.12, config.position[2]]}
      rotation={config.rotation ?? [0, 0, 0]}
      castShadow
      onClick={(e) => {
        e.stopPropagation();
        if (config.details) setInspectedItemId(config.id);
      }}
    >
      <boxGeometry args={[0.22, 0.22, 0.22]} />
      <meshStandardMaterial color="#7c9885" roughness={0.6} />
    </mesh>
  );
}

export function DeskItemRegistry() {
  const { compact } = useDeskLayout();
  const enabledItems = DESK_ITEMS.filter((item) => item.enabled);

  return (
    <group>
      {enabledItems.map((base) => {
        const item = compact && base.compact ? { ...base, ...base.compact } : base;
        switch (item.type) {
          case 'lamp':
            return <DeskLamp key={item.id} config={item} />;
          case 'clock':
            return <DeskClock key={item.id} config={item} />;
          case 'papers':
            return <ProjectPapers key={item.id} config={item} />;
          default:
            return <CustomDeskItem key={item.id} config={item} />;
        }
      })}
    </group>
  );
}
