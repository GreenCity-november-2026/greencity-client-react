import React, { useCallback, useEffect, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import AuthService from '../../../services/auth/AuthService';
import EventService from '../../../services/events/EventService';
import EventImages from './EventImages';
import { createDefaultPictureItem, resolveImageFiles } from './eventImageUtils';
import { useTranslation } from '../../../services/translation/TranslationService';
import EventDays from './EventDays';

import {
  MAX_EVENT_DAYS,
  createDefaultDay,
  resizeDays,
  toPayloadDay,
  validateDay,
  validateDayLocation
} from './eventDateUtils';
import './CreateEvent.scss';
import DiscardChangesModal from './DiscardChangesModal';
import RichTextEditor from './RichTextEditor';

const TITLE_MAX_LENGTH = 70;
const DESCRIPTION_MIN_LENGTH = 20;
const DESCRIPTION_MAX_LENGTH = 63206;

const CreateEvent = () => {
  const navigate = useNavigate();
  const { t, currentLanguage } = useTranslation();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [descriptionText, setDescriptionText] = useState('');
  const [showDiscardModal, setShowDiscardModal] = useState(false);
  const closeDiscardModal = useCallback(() => setShowDiscardModal(false), []);
  const [days, setDays] = useState(() => [createDefaultDay()]);
  const [open, setOpen] = useState(true);
  const [tags, setTags] = useState([]);
  const [tagsFailed, setTagsFailed] = useState(false);
  const [selectedTagIds, setSelectedTagIds] = useState([]);
  const [submitted, setSubmitted] = useState(false);
  // 'idle' | 'loading' | 'error'
  const [status, setStatus] = useState('idle');
  const [images, setImages] = useState([]);
  const [mainImageId, setMainImageId] = useState(null);
  const [imageError, setImageError] = useState('');

  useEffect(() => {
    EventService.getEventTags()
      .then(setTags)
      .catch(() => setTagsFailed(true));
  }, []);

  if (!AuthService.isAuthenticated()) {
    return <Navigate to="/events" replace />;
  }

  const errors = {
    title: title.trim() ? '' : t('events.create.error.title-required'),
    description:
      descriptionText.trim().length >= DESCRIPTION_MIN_LENGTH &&
      descriptionText.length <= DESCRIPTION_MAX_LENGTH
        ? ''
        : t('events.create.error.description-length'),
    tags: selectedTagIds.length > 0 ? '' : t('events.create.error.tags-required')
  };
  const dayErrors = days.map((day) => validateDay(day));
  const locationErrors = days.map((day) => validateDayLocation(day));
  const hasErrors =
    Object.values(errors).some(Boolean) ||
    dayErrors.some(Boolean) ||
    locationErrors.some((dayLocation) => Object.values(dayLocation).some(Boolean));

  const handleDurationChange = (e) => {
    const count = Number(e.target.value);
    setDays((current) => resizeDays(current, count));
  };

  const updateDay = (index, changes) => {
    setDays((current) => current.map((day, i) => (i === index ? { ...day, ...changes } : day)));
  };

  const toggleTag = (tagId) => {
    setSelectedTagIds((current) =>
      current.includes(tagId) ? current.filter((id) => id !== tagId) : [...current, tagId]
    );
  };

  const handlePublish = async () => {
    setSubmitted(true);
    if (hasErrors || status === 'loading') {
      return;
    }

    setStatus('loading');
    try {
      // No pictures chosen: the first proposed Greencity picture is used
      const imageItems = images.length > 0 ? images : [createDefaultPictureItem()];
      const mainIndex = Math.max(
        0,
        imageItems.findIndex((item) => item.id === mainImageId)
      );
      const files = await resolveImageFiles(imageItems);

      await EventService.createEvent(
        {
          title: title.trim(),
          description,
          open,
          tagIds: selectedTagIds,
          mainImageIndex: mainIndex,
          dates: days.map((day) => toPayloadDay(day))
        },
        files
      );
      navigate('/events');
    } catch (error) {
      if (error.response?.status === 413) {
        // The server rejected a file larger than 10 MB
        setImageError('events.create.error.image-size');
        setStatus('idle');
      } else {
        setStatus('error');
      }
    }
  };

  const showError = (field) => submitted && errors[field];

  return (
    <div className="create-event">
      <div className="create-event-container">
        <Link to="/events" className="create-event-back">
          &lt; {t('events.create.back')}
        </Link>
        <h1>{t('events.create.title')}</h1>
        <p className="create-event-hint">{t('events.create.hint')}</p>

        <div className="create-event-layout">
          <section className="create-event-card">
            <div className="create-event-title-row">
              <div className="create-event-field">
                <div className="create-event-label-row">
                  <label htmlFor="event-title">{t('events.create.field.title')}</label>
                  <span className="char-counter">
                    {title.length}/{TITLE_MAX_LENGTH}
                  </span>
                </div>
                <input
                  id="event-title"
                  type="text"
                  className={showError('title') ? 'invalid' : ''}
                  maxLength={TITLE_MAX_LENGTH}
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder={t('events.create.field.title-placeholder')}
                />
                {showError('title') && <p className="field-error">{errors.title}</p>}
              </div>

              <div className="create-event-field create-event-duration">
                <div className="create-event-label-row">
                  <label htmlFor="event-duration">{t('events.create.field.duration')}</label>
                </div>
                <select id="event-duration" value={days.length} onChange={handleDurationChange}>
                  {Array.from({ length: MAX_EVENT_DAYS }, (_, i) => i + 1).map((count) => (
                    <option key={count} value={count}>
                      {count} {t('events.create.day')}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <EventDays
              days={days}
              dayErrors={dayErrors}
              locationErrors={locationErrors}
              showErrors={submitted}
              onChange={updateDay}
            />

            <div className="create-event-field">
              <span id="event-description-label" className="create-event-label">
                {t('events.create.field.description')}
              </span>
              <RichTextEditor
                labelId="event-description-label"
                textLength={descriptionText.length}
                maxLength={DESCRIPTION_MAX_LENGTH}
                invalid={Boolean(showError('description'))}
                placeholder={t('events.create.field.description-placeholder')}
                onChange={(html, text) => {
                  setDescription(html);
                  setDescriptionText(text);
                }}
              />
              {showError('description') && <p className="field-error">{errors.description}</p>}
            </div>
          </section>

          <section className="create-event-card">
            <div className="create-event-field">
              <EventImages
                images={images}
                mainId={mainImageId}
                error={imageError}
                onImagesChange={setImages}
                onMainChange={setMainImageId}
                onError={setImageError}
              />
              <span className="create-event-label">{t('events.create.field.initiative-type')}</span>
              <div className="chips">
                {tags.map((tag) => (
                  <button
                    key={tag.id}
                    type="button"
                    aria-pressed={selectedTagIds.includes(tag.id)}
                    className={`chip ${selectedTagIds.includes(tag.id) ? 'selected' : ''} ${
                      showError('tags') ? 'invalid' : ''
                    }`}
                    onClick={() => toggleTag(tag.id)}
                  >
                    {currentLanguage === 'ua' ? tag.nameUa : tag.name}
                  </button>
                ))}
              </div>
              {tagsFailed && <p className="field-error">{t('events.create.error.tags-load')}</p>}
              {showError('tags') && <p className="field-error">{errors.tags}</p>}
            </div>

            <div className="create-event-field">
              <span className="create-event-label">{t('events.create.field.event-type')}</span>
              <div className="chips">
                <button
                  type="button"
                  aria-pressed={open}
                  className={`chip ${open ? 'selected' : ''}`}
                  onClick={() => setOpen(true)}
                >
                  {t('events.create.event-type.open')}
                </button>
                <button
                  type="button"
                  aria-pressed={!open}
                  className={`chip ${!open ? 'selected' : ''}`}
                  onClick={() => setOpen(false)}
                >
                  {t('events.create.event-type.closed')}
                </button>
              </div>
            </div>
          </section>
        </div>

        {status === 'error' && <p className="field-error">{t('events.create.error.server')}</p>}

        <div className="create-event-actions">
          <button type="button" className="cancel-button" onClick={() => setShowDiscardModal(true)}>
            {t('events.create.button.cancel')}
          </button>
          <button
            type="button"
            className={`primary-global-button btn ${status === 'loading' ? 'disabled' : ''}`}
            onClick={handlePublish}
            disabled={status === 'loading'}
          >
            {t('events.create.button.publish')}
          </button>
        </div>
      </div>
      {showDiscardModal && (
        <DiscardChangesModal onConfirm={() => navigate('/events')} onCancel={closeDiscardModal} />
      )}
    </div>
  );
};

export default CreateEvent;
