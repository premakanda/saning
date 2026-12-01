import type { ChatDraft } from './chatAdapter';

function showDialog() {
  const dialog = document.getElementById('contact-modal');
  if (dialog instanceof HTMLDialogElement && !dialog.open) dialog.showModal();
}
export function openContactModal() {
  window.dispatchEvent(new Event('aquaprema-contact'));
  showDialog();
}
export function openChatContactModal(draft: ChatDraft) {
  window.dispatchEvent(
    new CustomEvent('aquaprema-chat-lead', { detail: draft }),
  );
  showDialog();
}
