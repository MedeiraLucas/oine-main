import React from 'react';
import './Modal.css';

const Modal = ({ show, title, message, onClose }) => {
  if (!show) {
    return null;
  }

  return (
    <div className="modal-overlay">
      <div className="modal-content card"> {/* Usa o estilo de card do glassmorphism */}
        <div className="modal-header">
          <h3 className="modal-title">{title}</h3>
          <button onClick={onClose} className="modal-close-button">&times;</button>
        </div>
        <div className="modal-body">
          <p>{message}</p>
        </div>
        <div className="modal-footer">
          <button onClick={onClose} className="modal-ok-button">OK</button>
        </div>
      </div>
    </div>
  );
};

export default Modal;