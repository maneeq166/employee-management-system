export const formatDate = (value) => {
  if (!value) return '-';
  const date = new Date(value);
  return date.toLocaleDateString();
};

export const formatMonth = (value) => {
  if (!value) return '-';
  const date = new Date(`${value}-01`);
  return date.toLocaleDateString(undefined, { month: 'short', year: 'numeric' });
};

export const formatTime = (value) => {
  if (!value) return '-';
  return new Date(value).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
};
