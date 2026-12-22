import React from 'react';
import { Language, OrderStatus } from '../types';
import { STATUS_LABELS } from '../data/translations';

export const StatusLabel: React.FC<{ status: OrderStatus; lang: Language }> = ({ status, lang }) => {
  const meta = STATUS_LABELS[status] || STATUS_LABELS['New Order'];
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 text-xs font-medium rounded-md border whitespace-nowrap shrink-0 ${meta.color}`}
    >
      {lang === 'bn' ? meta.bn : meta.en}
    </span>
  );
};
