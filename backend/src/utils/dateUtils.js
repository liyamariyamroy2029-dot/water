const DATE_KEY_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

function formatDateKey(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function isValidDateKey(value) {
  if (typeof value !== 'string' || !DATE_KEY_PATTERN.test(value)) {
    return false;
  }
  const [year, month, day] = value.split('-').map(Number);
  const parsed = new Date(year, month - 1, day);
  return (
    parsed.getFullYear() === year &&
    parsed.getMonth() === month - 1 &&
    parsed.getDate() === day
  );
}

function buildDateWindow(endDateKey, days) {
  const [year, month, day] = endDateKey.split('-').map(Number);
  const end = new Date(year, month - 1, day);
  const keys = [];
  for (let offset = days - 1; offset >= 0; offset -= 1) {
    const d = new Date(end);
    d.setDate(end.getDate() - offset);
    keys.push(formatDateKey(d));
  }
  return keys;
}

module.exports = {
  formatDateKey,
  isValidDateKey,
  buildDateWindow,
};
