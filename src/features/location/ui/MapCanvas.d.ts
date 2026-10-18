import type { MapLocation } from '../api';

export function MapCanvas(props: {
  items: MapLocation[];
  ownId: string;
  selectedId: string | null;
  onSelect: (id: string) => void;
}): React.JSX.Element | null;
