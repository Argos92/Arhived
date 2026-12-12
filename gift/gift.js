'use strict';
document.querySelectorAll('[data-gift-open]').forEach(link => {
  link.addEventListener('click', event => {
    event.preventDefault();
    const request = document.querySelector('#request');
    request.showModal();
    request.querySelector('input').focus();
  });
});
// Identify gift enquiries in the existing research field without changing its endpoint.
document.querySelector('#lead-form').addEventListener('submit', () => {
  const field = document.querySelector('#lead-research');
  if (field.value.trim() && !field.value.startsWith('[Подарок семье]')) {
    field.value = '[Подарок семье] ' + field.value;
  }
}, { capture: true });
