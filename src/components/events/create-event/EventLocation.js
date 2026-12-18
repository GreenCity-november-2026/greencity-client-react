import React, { useMemo, useRef } from 'react';
import { Autocomplete, GoogleMap, Marker, useJsApiLoader } from '@react-google-maps/api';
import { useTranslation } from '../../../services/translation/TranslationService';
import { GOOGLE_MAPS_LOADER_OPTIONS } from '../../../config/googleMaps';

// Lviv, the same default center as on the Places map
const DEFAULT_CENTER = { lat: 49.84579567734425, lng: 24.025124653312258 };
const ADDRESS_MAX_LENGTH = 255;
const AUTOCOMPLETE_OPTIONS = { fields: ['formatted_address', 'geometry', 'name'] };

const EventLocation = ({ id, address, latitude, longitude, error, onChange }) => {
  const { t } = useTranslation();
  const { isLoaded, loadError } = useJsApiLoader(GOOGLE_MAPS_LOADER_OPTIONS);
  const autocompleteRef = useRef(null);

  const hasPin = latitude !== null && longitude !== null;
  // The center must keep the same reference between renders, otherwise the map
  // jumps back every time the form is re-rendered
  const center = useMemo(
    () => (hasPin ? { lat: latitude, lng: longitude } : DEFAULT_CENTER),
    [hasPin, latitude, longitude]
  );
  const mapsAvailable = isLoaded && !loadError;

  const handleAddressChange = (e) => {
    // Typed text has no coordinates until a suggestion is chosen or the map is clicked
    onChange({ address: e.target.value, latitude: null, longitude: null });
  };

  const handlePlaceChanged = () => {
    const place = autocompleteRef.current?.getPlace();
    if (!place?.geometry?.location) {
      return;
    }
    onChange({
      address: place.formatted_address || place.name || '',
      latitude: place.geometry.location.lat(),
      longitude: place.geometry.location.lng()
    });
  };

  const handleMapClick = (e) => {
    if (!e.latLng) {
      return;
    }
    const lat = e.latLng.lat();
    const lng = e.latLng.lng();
    onChange({ latitude: lat, longitude: lng });

    // Fill the address in by the clicked point
    new window.google.maps.Geocoder().geocode({ location: { lat, lng } }, (results, status) => {
      if (status === 'OK' && results[0]) {
        onChange({ address: results[0].formatted_address });
      }
    });
  };

  const input = (
    <input
      id={id}
      type="text"
      className={error ? 'invalid' : ''}
      maxLength={ADDRESS_MAX_LENGTH}
      value={address}
      onChange={handleAddressChange}
      placeholder={t('events.create.field.location-placeholder')}
    />
  );

  return (
    <div className="event-day-location">
      <label htmlFor={id}>{t('events.create.field.location')}</label>
      {mapsAvailable ? (
        <Autocomplete
          onLoad={(autocomplete) => {
            autocompleteRef.current = autocomplete;
          }}
          onPlaceChanged={handlePlaceChanged}
          options={AUTOCOMPLETE_OPTIONS}
        >
          {input}
        </Autocomplete>
      ) : (
        input
      )}
      {error && <p className="field-error">{t(error)}</p>}
      {mapsAvailable && (
        <GoogleMap
          mapContainerClassName="event-location-map"
          center={center}
          zoom={hasPin ? 15 : 12}
          onClick={handleMapClick}
        >
          {hasPin && <Marker position={center} />}
        </GoogleMap>
      )}
    </div>
  );
};

export default EventLocation;
