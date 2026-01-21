const DAY_MS = 24 * 60 * 60 * 1000;

const toDateOnly = (value) => {
  if (value instanceof Date) {
    return new Date(value.getFullYear(), value.getMonth(), value.getDate());
  }
  if (typeof value === 'string') {
    return new Date(`${value}T00:00:00`);
  }
  return new Date();
};

const clampInterval = (value) => {
  const parsed = parseInt(value, 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 1;
};

const normalizeFrequency = (frequency) => {
  if (!frequency || typeof frequency !== 'object') {
    return { type: 'daily' };
  }

  if (frequency.type === 'daily') {
    return { type: 'daily' };
  }

  if (frequency.type === 'custom') {
    const mode = frequency.mode || 'everyDays';
    const interval = clampInterval(frequency.interval);
    const startDate = frequency.startDate || null;
    const days = Array.isArray(frequency.days)
      ? frequency.days.filter((d) => Number.isInteger(d) && d >= 0 && d <= 6)
      : [];
    const dates = Array.isArray(frequency.dates)
      ? frequency.dates.filter((d) => Number.isInteger(d) && d >= 1 && d <= 31)
      : [];

    return {
      type: 'custom',
      mode,
      interval,
      startDate,
      days,
      dates,
    };
  }

  return { type: 'daily' };
};

export const parseFrequency = (raw) => {
  if (!raw) return { type: 'daily' };

  if (typeof raw === 'object') {
    return normalizeFrequency(raw);
  }

  if (raw === 'daily' || raw === 'everyday') {
    return { type: 'daily' };
  }

  if (raw === 'weekdays') {
    return normalizeFrequency({ type: 'custom', mode: 'weekly', interval: 1, days: [1, 2, 3, 4, 5] });
  }

  if (raw === 'weekends') {
    return normalizeFrequency({ type: 'custom', mode: 'weekly', interval: 1, days: [0, 6] });
  }

  if (raw.startsWith('custom:')) {
    const days = raw
      .slice('custom:'.length)
      .split(',')
      .map((d) => parseInt(d, 10))
      .filter((d) => Number.isInteger(d) && d >= 0 && d <= 6);
    return normalizeFrequency({ type: 'custom', mode: 'weekly', interval: 1, days });
  }

  if (raw.trim().startsWith('{')) {
    try {
      const parsed = JSON.parse(raw);
      return normalizeFrequency(parsed);
    } catch (error) {
      return { type: 'daily' };
    }
  }

  return { type: 'daily' };
};

const getStartDate = (habit, frequency) => {
  if (frequency.startDate) return toDateOnly(frequency.startDate);
  if (habit?.created_at) return toDateOnly(habit.created_at.split('T')[0]);
  return toDateOnly(new Date());
};

const isEveryDays = (date, startDate, interval) => {
  const diffDays = Math.floor((toDateOnly(date).getTime() - startDate.getTime()) / DAY_MS);
  if (diffDays < 0) return false;
  return diffDays % interval === 0;
};

const isWeekly = (date, startDate, interval, days) => {
  if (!days.length) return false;
  const diffDays = Math.floor((toDateOnly(date).getTime() - startDate.getTime()) / DAY_MS);
  if (diffDays < 0) return false;
  const weekIndex = Math.floor(diffDays / 7);
  return weekIndex % interval === 0 && days.includes(toDateOnly(date).getDay());
};

const isMonthly = (date, startDate, interval, dates) => {
  if (!dates.length) return false;
  const target = toDateOnly(date);
  if (target < startDate) return false;
  const monthsDiff = (target.getFullYear() - startDate.getFullYear()) * 12
    + (target.getMonth() - startDate.getMonth());
  return monthsDiff % interval === 0 && dates.includes(target.getDate());
};

export const isHabitScheduledOnDate = (habit, date) => {
  const frequency = parseFrequency(habit?.frequency);
  if (frequency.type === 'daily') return true;
  if (frequency.type !== 'custom') return true;

  const startDate = getStartDate(habit, frequency);
  const interval = clampInterval(frequency.interval);

  if (frequency.mode === 'everyDays') {
    return isEveryDays(date, startDate, interval);
  }

  if (frequency.mode === 'weekly') {
    return isWeekly(date, startDate, interval, frequency.days || []);
  }

  if (frequency.mode === 'monthly') {
    return isMonthly(date, startDate, interval, frequency.dates || []);
  }

  return true;
};

const WEEKDAY_LABELS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export const formatFrequencySummary = (rawFrequency) => {
  const frequency = parseFrequency(rawFrequency);
  if (frequency.type === 'daily') return 'Everyday';
  if (frequency.type !== 'custom') return 'Everyday';

  const interval = clampInterval(frequency.interval);

  if (frequency.mode === 'everyDays') {
    return `Every ${interval} day${interval === 1 ? '' : 's'}`;
  }

  if (frequency.mode === 'weekly') {
    const days = (frequency.days || []).map((d) => WEEKDAY_LABELS[d]).filter(Boolean);
    const daysLabel = days.length ? ` on ${days.join(', ')}` : '';
    return `Every ${interval} week${interval === 1 ? '' : 's'}${daysLabel}`;
  }

  if (frequency.mode === 'monthly') {
    const dates = (frequency.dates || []).slice().sort((a, b) => a - b);
    const dateLabel = dates.length ? ` on ${dates.join(', ')}` : '';
    return `Every ${interval} month${interval === 1 ? '' : 's'}${dateLabel}`;
  }

  return 'Everyday';
};

export const serializeFrequency = (frequency) => {
  const normalized = normalizeFrequency(frequency);
  if (normalized.type === 'daily') return 'daily';
  return JSON.stringify(normalized);
};

export default {
  parseFrequency,
  isHabitScheduledOnDate,
  formatFrequencySummary,
  serializeFrequency,
};
