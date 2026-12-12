// The libraries array must be a module constant: a new array on every render
// makes the loader reload the script
const GOOGLE_MAPS_LIBRARIES = ['places'];

// The same options must be used by every component that loads Google Maps
export const GOOGLE_MAPS_LOADER_OPTIONS = {
  id: 'google-map-script',
  googleMapsApiKey: process.env.REACT_APP_GOOGLE_MAPS_API_KEY || '',
  libraries: GOOGLE_MAPS_LIBRARIES
};
