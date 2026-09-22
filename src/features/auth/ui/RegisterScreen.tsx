import { zodResolver } from '@hookform/resolvers/zod';
import { Link } from 'expo-router';
import { Controller, useForm } from 'react-hook-form';
import { Text, View } from 'react-native';
import { useUnit } from 'effector-react';

import { $authError, $isAuthSubmitting, registerRequested } from '../model';
import { registerFormSchema, type RegisterForm } from '../schema';
import { useTheme } from '@/shared/theme/ThemeProvider';
import { Button } from '@/shared/ui/Button';
import { Card } from '@/shared/ui/Card';
import { Screen } from '@/shared/ui/Screen';
import { TextField } from '@/shared/ui/TextField';
import { AuthHeader } from './AuthHeader';

export function RegisterScreen() {
  const [submit, isSubmitting, authError] = useUnit([registerRequested, $isAuthSubmitting, $authError]);
  const { colors } = useTheme();
  const { control, handleSubmit } = useForm<RegisterForm>({
    resolver: zodResolver(registerFormSchema),
    defaultValues: { login: '', password: '', repeatPassword: '' },
  });

  return (
    <Screen scroll>
      <View className="mx-auto w-full max-w-md flex-1 justify-center py-6">
        <AuthHeader title="Создайте свой Pulse" description="Один простой аккаунт, чтобы делиться важным с теми, кому доверяете." />
        <Card>
          <View className="gap-5">
            <Controller control={control} name="login" render={({ field, fieldState }) => (
              <TextField label="Логин" value={field.value} onBlur={field.onBlur} onChangeText={field.onChange} error={fieldState.error?.message} autoComplete="username-new" />
            )} />
            <Controller control={control} name="password" render={({ field, fieldState }) => (
              <TextField label="Пароль" value={field.value} onBlur={field.onBlur} onChangeText={field.onChange} error={fieldState.error?.message} secureTextEntry autoComplete="new-password" />
            )} />
            <Controller control={control} name="repeatPassword" render={({ field, fieldState }) => (
              <TextField label="Повторите пароль" value={field.value} onBlur={field.onBlur} onChangeText={field.onChange} error={fieldState.error?.message} secureTextEntry autoComplete="new-password" />
            )} />
            {authError ? <Text style={{ color: colors.danger }}>{authError}</Text> : null}
            <Button title="Создать аккаунт" onPress={handleSubmit(submit)} loading={isSubmitting} />
          </View>
        </Card>
        <Text className="mt-7 text-center" style={{ color: colors.textSecondary }}>
          Уже есть аккаунт? <Link href="/login" style={{ color: colors.accent, fontWeight: '700' }}>Войти</Link>
        </Text>
      </View>
    </Screen>
  );
}
