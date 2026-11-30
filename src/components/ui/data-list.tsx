import { Ionicons } from '@expo/vector-icons';
import { FlashList } from '@shopify/flash-list';
import { RefreshControl, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { EmptyState, ErrorState, ListSkeleton } from '@/components/ui/feedback';
import { layout, palette, spacing } from '@/theme/tokens';

export interface ListQueryState {
  isLoading: boolean;
  isError: boolean;
  isRefetching: boolean;
  refetch: () => void;
}

export interface ListEmptyState {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  body?: string;
  actionLabel?: string;
  onAction?: () => void;
}

export interface DataListProps<T> {
  data: T[];
  keyExtractor: (item: T) => string;
  renderItem: (info: { item: T; index: number }) => React.ReactElement | null;
  query: ListQueryState;
  empty: ListEmptyState;
  separator?: number;
  header?: React.ReactElement | null;
  footer?: React.ReactElement | null;
  skeletonRows?: number;
  contentStyle?: StyleProp<ViewStyle>;
  padded?: boolean;
  extraData?: unknown;
}

/**
 * The list surface every collection screen shares: skeleton, error, pull to
 * refresh, empty state and tab-bar clearance in one place.
 */
export function DataList<T>({
  data,
  keyExtractor,
  renderItem,
  query,
  empty,
  separator = spacing.lg,
  header,
  footer,
  skeletonRows = 4,
  contentStyle,
  padded = true,
  extraData,
}: DataListProps<T>) {
  if (query.isLoading) {
    return (
      <View style={styles.pad}>
        <ListSkeleton rows={skeletonRows} />
      </View>
    );
  }

  if (query.isError) {
    return (
      <View style={styles.pad}>
        <ErrorState onRetry={query.refetch} />
      </View>
    );
  }

  return (
    <FlashList
      data={data}
      keyExtractor={keyExtractor}
      renderItem={renderItem}
      keyboardShouldPersistTaps="handled"
      extraData={extraData}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={[padded && styles.padded, contentStyle]}
      ItemSeparatorComponent={separator ? () => <View style={{ height: separator }} /> : undefined}
      ListHeaderComponent={header}
      ListFooterComponent={footer}
      ListEmptyComponent={
        <EmptyState
          icon={empty.icon}
          title={empty.title}
          body={empty.body}
          actionLabel={empty.actionLabel}
          onAction={empty.onAction}
        />
      }
      refreshControl={
        <RefreshControl
          refreshing={query.isRefetching}
          onRefresh={() => query.refetch()}
          tintColor={palette.brand}
          colors={[palette.brand]}
          progressBackgroundColor={palette.surface}
        />
      }
    />
  );
}

const styles = StyleSheet.create({
  padded: { paddingHorizontal: spacing.xl, paddingBottom: layout.tabBarClearance },
  pad: { paddingHorizontal: spacing.xl, paddingTop: spacing.lg },
});
