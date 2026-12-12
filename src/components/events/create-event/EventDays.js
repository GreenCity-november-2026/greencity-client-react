import React from 'react';
import { useTranslation } from '../../../services/translation/TranslationService';
import EventLocation from './EventLocation';
import { formatDate, getEffectiveTimes } from './eventDateUtils';
import './EventDays.scss';

const LINK_MAX_LENGTH = 2048;

const EventDays = ({ days, dayErrors, locationErrors, showErrors, onChange }) => {
  const { t } = useTranslation();
  const today = formatDate(new Date());

  return (
    <div className="event-days">
      {days.map((day, index) => {
        const { startTime, endTime } = getEffectiveTimes(day);
        const dateError = showErrors ? dayErrors[index] : '';
        const location = showErrors ? locationErrors[index] : { type: '', address: '', link: '' };
        const hasError = Boolean(dateError || location.type || location.address || location.link);

        return (
          <div className="event-day" key={index}>
            <div className="event-day-row">
              <span className={`event-day-badge ${hasError ? 'invalid' : ''}`}>
                {index + 1} {t('events.create.day')}
              </span>
              <input
                type="date"
                aria-label={t('events.create.field.date')}
                min={today}
                value={day.date}
                onChange={(e) => onChange(index, { date: e.target.value })}
              />
              <input
                type="time"
                aria-label={t('events.create.field.start-time')}
                value={startTime}
                disabled={day.allDay}
                onChange={(e) => onChange(index, { startTime: e.target.value })}
              />
              <span>&mdash;</span>
              <input
                type="time"
                aria-label={t('events.create.field.end-time')}
                value={endTime}
                disabled={day.allDay}
                onChange={(e) => onChange(index, { endTime: e.target.value })}
              />
              <label className="event-day-all-day">
                <input
                  type="checkbox"
                  checked={day.allDay}
                  onChange={(e) => onChange(index, { allDay: e.target.checked })}
                />
                {t('events.create.field.all-day')}
              </label>
            </div>
            {dateError && <p className="field-error">{t(dateError)}</p>}

            <div className="event-day-types">
              <label>
                <input
                  type="checkbox"
                  checked={day.place}
                  onChange={(e) => onChange(index, { place: e.target.checked })}
                />
                {t('events.create.field.place')}
              </label>
              <label>
                <input
                  type="checkbox"
                  checked={day.online}
                  onChange={(e) => onChange(index, { online: e.target.checked })}
                />
                {t('events.create.field.online')}
              </label>
            </div>
            {location.type && <p className="field-error">{t(location.type)}</p>}

            {day.place && (
              <EventLocation
                id={`event-location-${index}`}
                address={day.address}
                latitude={day.latitude}
                longitude={day.longitude}
                error={location.address}
                onChange={(changes) => onChange(index, changes)}
              />
            )}

            {day.online && (
              <div className="event-day-link">
                <label htmlFor={`event-link-${index}`}>{t('events.create.field.link')}</label>
                <input
                  id={`event-link-${index}`}
                  type="text"
                  className={location.link ? 'invalid' : ''}
                  maxLength={LINK_MAX_LENGTH}
                  value={day.onlineLink}
                  onChange={(e) => onChange(index, { onlineLink: e.target.value })}
                  placeholder={t('events.create.field.link-placeholder')}
                />
                {location.link && <p className="field-error">{t(location.link)}</p>}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};

export default EventDays;
