import { X } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { DESK_ITEMS } from '../config/deskLayout';
import { usePortfolioStore } from '../store/usePortfolioStore';

export function ItemInspectorModal() {
  const inspectedItemId = usePortfolioStore((s) => s.inspectedItemId);
  const setInspectedItemId = usePortfolioStore((s) => s.setInspectedItemId);
  const dialogRef = useRef<HTMLDialogElement>(null);

  const item = DESK_ITEMS.find((i) => i.id === inspectedItemId);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (item && !dialog.open) {
      dialog.showModal();
    } else if (!item && dialog.open) {
      dialog.close();
    }
  }, [item]);

  return (
    <dialog
      ref={dialogRef}
      className="item-dialog"
      aria-labelledby="item-modal-title"
      onCancel={(e) => {
        e.preventDefault();
        setInspectedItemId(null);
      }}
    >
      {item && (
        <div className="item-paper">
          <div className="diary-topbar">
            <h2 id="item-modal-title" className="item-title">
              {item.details?.title ?? item.label}
            </h2>
            <button
              type="button"
              className="diary-close-btn"
              onClick={() => setInspectedItemId(null)}
              aria-label="Close item details"
            >
              <X size={18} aria-hidden="true" />
            </button>
          </div>
          {item.type === 'papers' && (
            <img className="idea-art" src="/desk/ideas.jpg"
              alt="Project Ideas watercolor of an open window, meadow, leafy branch, color swatches and notebook" />
          )}
          <p className="item-desc">{item.description}</p>
          {item.details?.items && (
            <ul className="diary-highlights">
              {item.details.items.map((line, i) => (
                <li key={i}>{line}</li>
              ))}
            </ul>
          )}
          {item.details?.note && <p className="item-note">{item.details.note}</p>}
        </div>
      )}
    </dialog>
  );
}
