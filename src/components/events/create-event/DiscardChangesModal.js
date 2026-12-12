import React, { useEffect, useRef } from 'react';
import { useTranslation } from '../../../services/translation/TranslationService';
import './DiscardChangesModal.scss';

const DiscardChangesModal = ({ onConfirm, onCancel }) => {
  const { t } = useTranslation();
  const keepEditingRef = useRef(null);

  useEffect(() => {
    // The safe answer gets the focus; Escape also keeps editing
    keepEditingRef.current?.focus();
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        onCancel();
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [onCancel]);

  return (
    <div className="discard-modal-backdrop" onClick={onCancel}>
      <div
        className="discard-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="discard-modal-title"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 id="discard-modal-title">{t('events.create.discard.title')}</h2>
        <div className="discard-modal-actions">
          <button type="button" className="discard-button" onClick={onConfirm}>
            {t('events.create.discard.confirm')}
          </button>
          <button
            ref={keepEditingRef}
            type="button"
            className="primary-global-button btn"
            onClick={onCancel}
          >
            {t('events.create.discard.keep')}
          </button>
        </div>
      </div>
    </div>
  );
};

export default DiscardChangesModal;
