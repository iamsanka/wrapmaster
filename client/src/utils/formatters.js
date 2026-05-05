export const formatPrice = (price) => `€${parseFloat(price).toFixed(2)}`;

export const dayNames = [
  'Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'
];

export const formatDateTime = (date) =>
  new Date(date).toLocaleString('en-IE', {
    day: '2-digit', month: 'short',
    hour: '2-digit', minute: '2-digit',
  });

export const formatDate = (date) =>
  new Date(date).toLocaleDateString('en-IE', {
    day: '2-digit', month: 'short', year: 'numeric',
  });
