import type { ChatDraft } from './chatAdapter';

let contactOpener: HTMLElement | null = null;

function showDialog() {
  const dialog = document.getElementById('contact-modal');
  if (dialog instanceof HTMLDialogElement && !dialog.open) {
    contactOpener =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    dialog.showModal();
  }
}
export function showContactSuccess(form: HTMLFormElement) {
  const formDialog = form.closest('dialog');
  const returnFocus = formDialog
    ? contactOpener
    : form.querySelector('button[type="submit"]');
  formDialog?.close();
  window.dispatchEvent(
    new CustomEvent('aquaprema-contact-success', { detail: returnFocus }),
  );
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
