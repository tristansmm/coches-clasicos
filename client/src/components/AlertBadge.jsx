const LABELS = {
  itv: 'ITV',
  insurance: 'Seguro',
  oil: 'Aceite',
  tax: 'Impuesto',
  custom: 'Aviso',
};

const URGENCY_CLASS = {
  urgent: 'badge-urgent',
  soon: 'badge-soon',
  ok: 'badge-ok',
};

export default function AlertBadge({ alert }) {
  const label = LABELS[alert.type] || alert.type;
  const days = alert.daysRemaining;
  const daysLabel = days < 0 ? `vencido hace ${Math.abs(days)} días` : `en ${days} días`;

  return (
    <span className={`badge ${URGENCY_CLASS[alert.urgency] || 'badge-ok'}`}>
      {label} · {daysLabel}
    </span>
  );
}
