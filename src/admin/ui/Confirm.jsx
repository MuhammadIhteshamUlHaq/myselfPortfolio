import { createContext, useCallback, useContext, useRef, useState } from 'react';
import { useDialog } from '../../hooks/useDialog';

const ConfirmContext = createContext(null);
/** `const ok = await confirm({ title, message, confirmLabel, danger })` */
export const useConfirm = () => useContext(ConfirmContext);

export function ConfirmProvider({ children }) {
  const [request, setRequest] = useState(null);
  const resolver = useRef(null);

  const confirm = useCallback(
    (options) =>
      new Promise((resolve) => {
        resolver.current?.(false);
        resolver.current = resolve;
        setRequest(options);
      }),
    [],
  );

  const settle = (value) => {
    resolver.current?.(value);
    resolver.current = null;
    setRequest(null);
  };

  const ref = useDialog(Boolean(request), () => settle(false), { initialFocus: '[data-cancel]' });

  return (
    <ConfirmContext.Provider value={confirm}>
      {children}
      {request && (
        <div className="modal-backdrop" onClick={(e) => e.target === e.currentTarget && settle(false)}>
          <div className="modal" role="alertdialog" aria-modal="true" aria-labelledby="confirm-title" aria-describedby="confirm-message" ref={ref} tabIndex={-1}>
            <h2 id="confirm-title">{request.title}</h2>
            {request.message && <p id="confirm-message">{request.message}</p>}
            <div className="modal-actions">
              <button type="button" className="btn btn-ghost btn-sm" data-cancel onClick={() => settle(false)}>
                {request.cancelLabel || 'Cancel'}
              </button>
              <button type="button" className={`btn btn-sm ${request.danger ? 'btn-danger' : 'btn-primary'}`} onClick={() => settle(true)}>
                {request.confirmLabel || 'Confirm'}
              </button>
            </div>
          </div>
        </div>
      )}
    </ConfirmContext.Provider>
  );
}
