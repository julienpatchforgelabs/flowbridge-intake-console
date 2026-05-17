export function cn(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}

export function formatCurrency(value: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(value);
}

export function formatDateTime(value: string) {
  const date = new Date(value);
  const today = new Date();
  const startOfToday = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const startOfValue = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const dayDifference = Math.round(
    (startOfValue.getTime() - startOfToday.getTime()) / 86_400_000,
  );

  const timeLabel = new Intl.DateTimeFormat("en-US", {
    hour: "numeric",
    minute: "2-digit",
  }).format(date);

  if (dayDifference === 0) {
    return `Today, ${timeLabel}`;
  }

  if (dayDifference === -1) {
    return `Yesterday, ${timeLabel}`;
  }

  if (dayDifference === 1) {
    return `Tomorrow, ${timeLabel}`;
  }

  return `${new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
  }).format(date)}, ${timeLabel}`;
}

export function formatPercent(value: number) {
  return `${value}%`;
}

export function titleCase(value: string) {
  return value.replace(/\b\w/g, (char) => char.toUpperCase());
}

export function wait(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
