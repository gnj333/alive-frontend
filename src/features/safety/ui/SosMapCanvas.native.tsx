import MapView, { Marker } from 'react-native-maps';
type Props = { latitude: number; longitude: number; name: string };
export function SosMapCanvas({ latitude, longitude, name }: Props) {
  return <MapView style={{ flex: 1 }} initialRegion={{ latitude, longitude, latitudeDelta: 0.02, longitudeDelta: 0.02 }}>
    <Marker coordinate={{ latitude, longitude }} title={name} />
  </MapView>;
}
