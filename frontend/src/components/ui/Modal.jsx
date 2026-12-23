import { useEffect, useId, useRef } from 'react';
import { X } from 'lucide-react';

// Built on the browser's own <dialog>, which handles the Escape key and keyboard focus.
export function Modal({ title, onClose, children, width = 'max-w-xl' }) {
  const dialog = useRef(null);
  const titleId = useId();

  useEffect(() => {
    const element = dialog.current;
    element.showModal();
    return () => element.close();
  }, []);

  return (
    <dialog
      ref={dialog}
      aria-labelledby={titleId}
      onCancel={(event) => { event.preventDefault(); onClose(); }}
      className={`m-auto max-h-[92dvh] w-[calc(100%-2rem)] overflow-y-auto rounded-lg bg-white p-0 text-ink ${width}`}
    >
      <div className="flex items-center justify-between gap-4 border-b border-line px-5 py-4">
        <h2 id={titleId} className="text-xl">{title}</h2>
        <button type="button" onClick={onClose} aria-label="Close" className="rounded-md p-2 hover:bg-desk">
          <X size={20} aria-hidden="true" />
        </button>
      </div>
      <div className="p-5">{children}</div>
    </dialog>
  );
}
