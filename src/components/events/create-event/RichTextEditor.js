import React, { useRef, useState } from 'react';
import { useTranslation } from '../../../services/translation/TranslationService';
import './RichTextEditor.scss';

const FORMATS = [
  { command: 'bold', label: 'B', titleKey: 'events.create.editor.bold' },
  { command: 'italic', label: 'I', titleKey: 'events.create.editor.italic' },
  { command: 'underline', label: 'U', titleKey: 'events.create.editor.underline' }
];

const RichTextEditor = ({ labelId, textLength, maxLength, invalid, placeholder, onChange }) => {
  const { t } = useTranslation();
  const contentRef = useRef(null);
  const [activeFormats, setActiveFormats] = useState({});

  const refreshActiveFormats = () => {
    setActiveFormats(
      Object.fromEntries(
        FORMATS.map(({ command }) => [command, document.queryCommandState(command)])
      )
    );
  };

  const emitChange = () => {
    const element = contentRef.current;
    const text = element.textContent;
    if (!text) {
      // Browsers leave a <br> after all the text is deleted, it would hide the placeholder
      element.innerHTML = '';
    }
    onChange(text ? element.innerHTML : '', text);
  };

  const applyFormat = (command) => {
    contentRef.current.focus();
    document.execCommand('styleWithCSS', false, false);
    document.execCommand(command);
    emitChange();
    refreshActiveFormats();
  };

  const handlePaste = (e) => {
    // Only plain text is pasted: markup and styles of other pages are not allowed
    e.preventDefault();
    document.execCommand('insertText', false, e.clipboardData.getData('text/plain'));
  };

  return (
    <div className={`rich-text-editor ${invalid ? 'invalid' : ''}`}>
      <div className="rich-text-editor-toolbar">
        {FORMATS.map(({ command, label, titleKey }) => (
          <button
            key={command}
            type="button"
            className={`format-button ${command} ${activeFormats[command] ? 'active' : ''}`}
            aria-label={t(titleKey)}
            aria-pressed={Boolean(activeFormats[command])}
            // Keeps the selection in the text while the button is clicked
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => applyFormat(command)}
          >
            {label}
          </button>
        ))}
        <span className={`char-counter ${textLength > maxLength ? 'over-limit' : ''}`}>
          {textLength}/{maxLength}
        </span>
      </div>
      <div
        ref={contentRef}
        className="rich-text-editor-content"
        contentEditable
        role="textbox"
        aria-multiline="true"
        aria-labelledby={labelId}
        data-placeholder={placeholder}
        onInput={emitChange}
        onPaste={handlePaste}
        onDrop={(e) => e.preventDefault()}
        onKeyUp={refreshActiveFormats}
        onMouseUp={refreshActiveFormats}
        onFocus={refreshActiveFormats}
      />
    </div>
  );
};

export default RichTextEditor;
