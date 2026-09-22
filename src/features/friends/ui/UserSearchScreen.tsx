import { useState } from 'react';
import { useRouter } from 'expo-router';
import { Text, View } from 'react-native';
import { useUnit } from 'effector-react';

import {
  $hasSearched,
  $isSearchLoading,
  $searchError,
  $searchResults,
  $socialActionError,
  searchRetryRequested,
  searchSubmitted,
} from '../model';
import { useTheme } from '@/shared/theme/ThemeProvider';
import { Button } from '@/shared/ui/Button';
import { EmptyState } from '@/shared/ui/EmptyState';
import { ErrorState } from '@/shared/ui/ErrorState';
import { LoadingState } from '@/shared/ui/LoadingState';
import { Screen } from '@/shared/ui/Screen';
import { TextField } from '@/shared/ui/TextField';
import { RelationshipActions } from './RelationshipActions';
import { SocialScreenHeader } from './SocialScreenHeader';
import { SocialUserRow } from './SocialUserRow';

export function UserSearchScreen() {
  const [query, setQuery] = useState('');
  const [validationError, setValidationError] = useState<string | undefined>();
  const [users, hasSearched, isLoading, error, actionError, submit, retry] = useUnit([
    $searchResults,
    $hasSearched,
    $isSearchLoading,
    $searchError,
    $socialActionError,
    searchSubmitted,
    searchRetryRequested,
  ]);
  const router = useRouter();
  const { colors } = useTheme();
  const handleSubmit = () => {
    if (query.trim().length < 1) {
      setValidationError('Введите имя или логин');
      return;
    }
    setValidationError(undefined);
    submit(query);
  };

  return (
    <Screen scroll>
      <View className="w-full max-w-3xl self-center gap-6">
        <SocialScreenHeader title="Найти людей" subtitle="Ищите по имени или логину и управляйте заявками прямо из результатов." />
        <View className="gap-3">
          <TextField
            label="Имя или логин"
            value={query}
            error={validationError}
            placeholder="Например, alex"
            returnKeyType="search"
            onChangeText={(value) => { setQuery(value); setValidationError(undefined); }}
            onSubmitEditing={handleSubmit}
          />
          <Button title="Найти" loading={isLoading} onPress={handleSubmit} />
        </View>
        {actionError ? <Text className="text-center" style={{ color: colors.danger }}>{actionError}</Text> : null}
        {isLoading ? <LoadingState message="Ищем пользователей..." /> : null}
        {error && !isLoading ? <ErrorState message={error} onRetry={retry} /> : null}
        {hasSearched && !isLoading && !error && users.length === 0 ? (
          <EmptyState title="Никого не нашли" description="Проверьте запрос или попробуйте другое имя." />
        ) : null}
        {!hasSearched && !isLoading ? (
          <EmptyState title="Начните с поиска" description="Введите хотя бы один символ. Поиск запускается только по кнопке." />
        ) : null}
        {!isLoading && !error ? users.map((user) => (
          <SocialUserRow key={user.id} user={user} onOpen={() => router.push(`/user/${user.id}`)}>
            <RelationshipActions userId={user.id} relationship={user.relationship} />
          </SocialUserRow>
        )) : null}
      </View>
    </Screen>
  );
}
