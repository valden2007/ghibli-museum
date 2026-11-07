// Заглушка сцены design-v2: пустая бумажная сцена, без ошибок.
export function mountScene(root) {
  if (!root) return;
  root.dataset.scene = 'template';
  root.style.background = 'var(--paper, #e8e4d7)';
}
export function unmountScene(root) {
  if (root) delete root.dataset.scene;
}