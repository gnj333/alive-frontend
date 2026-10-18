import { useEffect, useRef, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { useTheme } from '@/shared/theme/ThemeProvider';
import { Button } from '@/shared/ui/Button';

type Props = { disabled: boolean; onSend: () => void };
export function SosHoldButton({ disabled, onSend }: Props) {
  const { colors } = useTheme();
  const [seconds, setSeconds] = useState<number | null>(null);
  const [holding, setHolding] = useState(false);
  const holdTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const sendRef = useRef(onSend);
  sendRef.current = onSend;
  const cancelHold = () => { if (holdTimer.current) clearTimeout(holdTimer.current); holdTimer.current = null; setHolding(false); };
  useEffect(() => () => { if (holdTimer.current) clearTimeout(holdTimer.current); }, []);
  useEffect(() => {
    if (seconds === null || disabled) return;
    const timer = setTimeout(() => {
      if (seconds === 1) { setSeconds(null); sendRef.current(); }
      else setSeconds(seconds - 1);
    }, 1000);
    return () => clearTimeout(timer);
  }, [seconds, disabled]);
  const begin = () => {
    if (disabled || seconds !== null) return;
    setHolding(true);
    holdTimer.current = setTimeout(() => { holdTimer.current = null; setHolding(false); setSeconds(3); }, 2000);
  };
  return <View className="items-center gap-4 py-5">
    <Pressable accessibilityRole="button" accessibilityLabel="Отправить SOS" accessibilityHint="Удерживайте две секунды, затем дождитесь обратного отсчёта"
      accessibilityActions={[{ name: 'activate', label: 'Начать обратный отсчёт SOS' }]}
      onAccessibilityAction={() => { if (!disabled && seconds === null) setSeconds(3); }}
      onPressIn={begin} onPressOut={cancelHold} disabled={disabled || seconds !== null}
      className="h-48 w-48 items-center justify-center rounded-full border-4" style={{ backgroundColor: colors.danger, borderColor: colors.surface }}>
      <Text className="text-4xl font-black text-white">SOS</Text>
      <Text className="text-center font-semibold text-white">{holding ? 'Держите…' : 'Удерживайте 2 сек'}</Text>
    </Pressable>
    {seconds !== null ? <View className="items-center gap-3">
      <Text accessibilityLiveRegion="assertive" className="text-xl font-bold" style={{ color: colors.danger }}>Отправка через {seconds}…</Text>
      <Button title="Отменить отправку" variant="secondary" onPress={() => setSeconds(null)} />
    </View> : <Text className="text-center" style={{ color: colors.textSecondary }}>У вас будет 3 секунды, чтобы отменить отправку.</Text>}
  </View>;
}
