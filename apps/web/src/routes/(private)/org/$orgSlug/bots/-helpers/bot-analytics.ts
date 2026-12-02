export type AnalyticsPeriod = {
  from: string;
  to: string;
};

export function getBrowserTimezone() {
  return Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
}

export function formatDateInput(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function getCurrentMonthPeriod(now = new Date()): AnalyticsPeriod {
  const firstDay = new Date(now.getFullYear(), now.getMonth(), 1);
  const lastDay = new Date(now.getFullYear(), now.getMonth() + 1, 0);

  return {
    from: formatDateInput(firstDay),
    to: formatDateInput(lastDay),
  };
}

export function getAnalyticsPeriod(
  from: string | undefined,
  to: string | undefined,
  now = new Date(),
): AnalyticsPeriod {
  const defaultPeriod = getCurrentMonthPeriod(now);
  return {
    from: from ?? defaultPeriod.from,
    to: to ?? defaultPeriod.to,
  };
}
