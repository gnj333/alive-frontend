import { useEffect, useRef } from 'react';
import MapView, { Marker } from 'react-native-maps';

import type { MapLocation } from '../api';
import { MapPersonMarker } from './MapPersonMarker';
import { isStaleLocation } from '../isStaleLocation';

type Props = { items: MapLocation[]; ownId: string; selectedId: string | null; onSelect: (id: string) => void };

export function MapCanvas({ items, ownId, selectedId, onSelect }: Props) {
  const map = useRef<MapView>(null);
  const center = items.find((item) => item.userId === selectedId) ?? items.find((item) => item.userId === ownId) ?? items[0];
  const selected = items.find((item) => item.userId === selectedId);
  useEffect(() => {
    if (selected) map.current?.animateToRegion({ latitude: selected.latitude, longitude: selected.longitude, latitudeDelta: 0.06, longitudeDelta: 0.06 }, 350);
  }, [selected?.latitude, selected?.longitude, selected?.userId]);
  if (!center) return null;
  return <MapView ref={map} style={{ flex: 1 }} initialRegion={{ latitude: center.latitude, longitude: center.longitude, latitudeDelta: 0.06, longitudeDelta: 0.06 }}>
    {items.map((item) => {
      const name = item.displayName ?? item.login;
      return <Marker key={item.userId} coordinate={{ latitude: item.latitude, longitude: item.longitude }}
        title={name} onPress={() => onSelect(item.userId)} tracksViewChanges>
        <MapPersonMarker name={name} uri={item.avatarUrl ?? undefined}
          selected={selectedId === item.userId} own={item.userId === ownId} stale={isStaleLocation(item.updatedAt)} />
      </Marker>;
    })}
  </MapView>;
}
