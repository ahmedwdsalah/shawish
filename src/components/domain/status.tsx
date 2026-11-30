import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';

import { StatusPill } from '@/components/ui/surfaces';
import { useDb, useSession } from '@/data/store';
import type { ApplicationStatusKey, DocumentStatus } from '@/domain/types';
import type { StatusTone } from '@/theme/tokens';

export function useWorkflow() {
  const statuses = useDb((s) => s.db.statuses);
  const locale = useSession((s) => s.locale);

  return useMemo(() => {
    const sorted = [...statuses].sort((a, b) => a.order - b.order);
    const find = (key: ApplicationStatusKey) => sorted.find((s) => s.key === key);
    const maxOrder = Math.max(...sorted.map((s) => s.order), 2);
    return {
      statuses: sorted,
      activeStatuses: sorted.filter((s) => s.active),
      label: (key: ApplicationStatusKey) => {
        const status = find(key);
        if (!status) return key;
        return locale === 'ar' ? status.labelAr : status.label;
      },
      tone: (key: ApplicationStatusKey): StatusTone => (find(key)?.tone ?? 'neutral') as StatusTone,
      isTerminal: (key: ApplicationStatusKey) => Boolean(find(key)?.isTerminal),
      description: (key: ApplicationStatusKey) => find(key)?.description ?? '',
      order: (key: ApplicationStatusKey) => find(key)?.order ?? 0,
      progress: (key: ApplicationStatusKey) => {
        const status = find(key);
        if (!status) return 0;
        return Math.round(((status.order - 1) / Math.max(maxOrder - 1, 1)) * 100);
      },
    };
  }, [statuses, locale]);
}

export function StatusBadge({ status, size = 'md' }: { status: ApplicationStatusKey; size?: 'sm' | 'md' }) {
  const { label, tone } = useWorkflow();
  return <StatusPill label={label(status)} tone={tone(status)} size={size} />;
}

const documentToneMap: Record<DocumentStatus, StatusTone> = {
  missing: 'neutral',
  uploaded: 'info',
  in_review: 'accent',
  approved: 'success',
  rejected: 'danger',
  expired: 'neutral',
};

export function DocumentBadge({ status, size = 'md' }: { status: DocumentStatus; size?: 'sm' | 'md' }) {
  const { t } = useTranslation();
  return <StatusPill label={t(`docStatus.${status}`)} tone={documentToneMap[status]} size={size} />;
}

