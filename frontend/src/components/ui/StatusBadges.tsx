import React from 'react';
import { IncidentStatus, Severity } from '../../types';
import { SEVERITY_META, STATUS_META } from '../../utils/labels';

export const SeverityBadge: React.FC<{ severity: Severity }> = ({ severity }) => {
  const meta = SEVERITY_META[severity] || SEVERITY_META.P2;
  return (
    <span
      title={`${severity}: ${meta.description}`}
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium border ${meta.badgeClass}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${meta.dotClass}`} />
      <span>{meta.label}</span>
    </span>
  );
};

export const StatusBadge: React.FC<{ status: IncidentStatus }> = ({ status }) => {
  const meta = STATUS_META[status] || STATUS_META.triggered;
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium border ${meta.badgeClass}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${meta.dotClass}`} />
      <span>{meta.label}</span>
    </span>
  );
};
