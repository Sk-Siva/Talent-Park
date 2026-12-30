import { useRef } from "react";

const ConfirmButton = ({ label, title, message, onConfirm }) => {
  const dialog = useRef(null);

  return (
    <>
      <button type="button" className="button button-danger" onClick={() => dialog.current.showModal()}>
        {label}
      </button>
      <dialog ref={dialog} className="confirm" aria-label={title}>
        <h2>{title}</h2>
        <p>{message}</p>
        <div className="actions">
          <button type="button" className="button button-outline" onClick={() => dialog.current.close()}>
            Cancel
          </button>
          <button
            type="button"
            className="button button-delete"
            onClick={() => {
              dialog.current.close();
              onConfirm();
            }}
          >
            Yes, delete
          </button>
        </div>
      </dialog>
    </>
  );
};

export default ConfirmButton;
