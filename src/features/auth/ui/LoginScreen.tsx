import { zodResolver } from '@hookform/resolvers/zod';
import { Link } from 'expo-router';
import { Controller, useForm } from 'react-hook-form';
import { Text, View } from 'react-native';
import { useUnit } from 'effector-react';

import { $authError, $isAuthSubmitting, loginRequested } from '../model';
import { loginFormSchema, type LoginForm } from '../schema';
import { useTheme } from '@/shared/theme/ThemeProvider';
import { Button } from '@/shared/ui/Button';
import { GlassCard } from '@/shared/ui/GlassCard';
import { Screen } from '@/shared/ui/Screen';
import { TextField } from '@/shared/ui/TextField';
import { AuthHeader } from './AuthHeader';

export function LoginScreen() {
  const [submit, isSubmitting, authError] = useUnit([loginRequested, $isAuthSubmitting, $authError]);
  const { colors } = useTheme();
  const { control, handleSubmit } = useForm<LoginForm>({
    resolver: zodResolver(loginFormSchema),
    defaultValues: { login: '', password: '' },
  });

  return (
    <Screen scroll>
      <View className="mx-auto w-full max-w-md flex-1 justify-center py-6">
        <AuthHeader title="С возвращением" description="Войдите, чтобы снова быть рядом с близкими." />
        <GlassCard>
          <View className="gap-5">
            <Controller control={control} name="login" render={({ field, fieldState }) => (
              <TextField label="Логин" value={field.value} onBlur={field.onBlur} onChangeText={field.onChange} error={fieldState.error?.message} autoComplete="username" />
            )} />
            <Controller control={control} name="password" render={({ field, fieldState }) => (
              <TextField label="Пароль" value={field.value} onBlur={field.onBlur} onChangeText={field.onChange} error={fieldState.error?.message} secureTextEntry autoComplete="current-password" />
            )} />
            {authError ? <Text style={{ color: colors.danger }}>{authError}</Text> : null}
            <Button title="Войти" onPress={handleSubmit(submit)} loading={isSubmitting} />
          </View>
        </GlassCard>
        <Text className="mt-7 text-center" style={{ color: colors.textSecondary }}>
          Нет аккаунта? <Link href="/register" style={{ color: colors.accent, fontWeight: '700' }}>Создать</Link>
        </Text>
      </View>
    </Screen>
  );
}
