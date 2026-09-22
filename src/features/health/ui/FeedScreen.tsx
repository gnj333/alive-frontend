import { HealthStatus } from './HealthStatus';
import { PlaceholderScreen } from '@/shared/ui/PlaceholderScreen';

export function FeedScreen() {
  return (
    <PlaceholderScreen
      eyebrow="Pulse"
      title="Оставайтесь рядом"
      description="Здесь появятся актуальные статусы близких людей. Основа приложения готова к следующему этапу."
    >
      <HealthStatus />
    </PlaceholderScreen>
  );
}
