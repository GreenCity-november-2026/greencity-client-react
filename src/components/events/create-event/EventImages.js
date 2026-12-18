import React, { useRef } from 'react';
import { useTranslation } from '../../../services/translation/TranslationService';
import {
  ALLOWED_IMAGE_TYPES,
  GREENCITY_PICTURES,
  MAX_EVENT_IMAGES,
  createImageItem,
  validateImageFile
} from './eventImageUtils';
import './EventImages.scss';

const CAROUSEL_STEP_PX = 100;

const EventImages = ({ images, mainId, error, onImagesChange, onMainChange, onError }) => {
  const { t } = useTranslation();
  const fileInputRef = useRef(null);
  const carouselRef = useRef(null);

  const isFull = images.length >= MAX_EVENT_IMAGES;
  // If the main picture was removed, the first one becomes the main
  const currentMainId = (images.find((image) => image.id === mainId) || images[0])?.id;

  const handleFilesSelected = (e) => {
    const files = Array.from(e.target.files);
    // Allows to choose the same file again after removing it
    e.target.value = '';

    const result = [...images];
    let firstError = '';
    files.forEach((file) => {
      if (result.length >= MAX_EVENT_IMAGES) {
        firstError = firstError || 'events.create.error.image-count';
        return;
      }
      const fileError = validateImageFile(file);
      if (fileError) {
        firstError = firstError || fileError;
        return;
      }
      result.push(createImageItem({ file, src: URL.createObjectURL(file), name: file.name }));
    });

    onError(firstError);
    onImagesChange(result);
  };

  const handlePictureClick = (src) => {
    if (isFull || images.some((image) => image.src === src)) {
      return;
    }
    onError('');
    onImagesChange([...images, createImageItem({ src, name: src.split('/').pop() })]);
  };

  const handleRemove = (image) => {
    if (image.file) {
      URL.revokeObjectURL(image.src);
    }
    onError('');
    onImagesChange(images.filter((item) => item.id !== image.id));
  };

  return (
    <div className="event-images">
      <div className="event-images-header">
        <span className="event-images-title">{t('events.create.field.picture')}</span>
        <span className="char-counter">
          {images.length}/{MAX_EVENT_IMAGES}
        </span>
      </div>
      <p className={`event-images-hint ${error ? 'invalid' : ''}`}>
        {t(error || 'events.create.field.picture-hint')}
      </p>

      <div className="event-images-list">
        <button
          type="button"
          className="event-image-add"
          disabled={isFull}
          aria-label={t('events.create.image.add')}
          onClick={() => fileInputRef.current.click()}
        >
          +
        </button>
        <input
          ref={fileInputRef}
          type="file"
          hidden
          multiple
          accept={ALLOWED_IMAGE_TYPES.join(',')}
          onChange={handleFilesSelected}
        />
        {images.map((image) => (
          <div key={image.id} className={`event-image ${image.id === currentMainId ? 'main' : ''}`}>
            <button
              type="button"
              className="event-image-select"
              onClick={() => onMainChange(image.id)}
            >
              <img src={image.src} alt="" />
            </button>
            {image.id === currentMainId && (
              <span className="event-image-main-label">{t('events.create.image.main')}</span>
            )}
            <button
              type="button"
              className="event-image-remove"
              aria-label={t('events.create.image.remove')}
              onClick={() => handleRemove(image)}
            >
              &times;
            </button>
          </div>
        ))}
      </div>

      <span className="event-images-subtitle">{t('events.create.field.greencity-pictures')}</span>
      <div className="event-pictures">
        <div className="event-pictures-list" ref={carouselRef}>
          {GREENCITY_PICTURES.map((src) => (
            <button
              key={src}
              type="button"
              className={`event-picture ${images.some((image) => image.src === src) ? 'added' : ''}`}
              disabled={isFull}
              onClick={() => handlePictureClick(src)}
            >
              <img src={src} alt="" />
            </button>
          ))}
        </div>
        <button
          type="button"
          className="event-pictures-next"
          aria-label={t('events.create.image.next')}
          onClick={() =>
            carouselRef.current.scrollBy({ left: CAROUSEL_STEP_PX, behavior: 'smooth' })
          }
        >
          &gt;
        </button>
      </div>
    </div>
  );
};

export default EventImages;
