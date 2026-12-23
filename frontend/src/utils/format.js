const dateFormat = new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
const dateTimeFormat = new Intl.DateTimeFormat('en-IN', {
  day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit',
});

export const formatDate = (value) => (value ? dateFormat.format(new Date(value)) : 'Not known');
export const formatDateTime = (value) => (value ? dateTimeFormat.format(new Date(value)) : 'Never');

export const plural = (count, one, many = `${one}s`) => `${count} ${count === 1 ? one : many}`;

// Value for <input type="datetime-local">, which works in the user's own time zone
export function toLocalInput(value) {
  if (!value) return '';
  const date = new Date(value);
  return new Date(date.getTime() - date.getTimezoneOffset() * 60_000).toISOString().slice(0, 16);
}
