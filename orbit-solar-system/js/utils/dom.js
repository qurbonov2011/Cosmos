export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

export function openModal(id) {
  const el = document.getElementById(id);
  if (el) el.classList.add('is-open');
}
export function closeModal(id) {
  const el = document.getElementById(id);
  if (el) el.classList.remove('is-open');
}
export function closeAllModals() {
  document.querySelectorAll('.modal.is-open').forEach((m) => m.classList.remove('is-open'));
}