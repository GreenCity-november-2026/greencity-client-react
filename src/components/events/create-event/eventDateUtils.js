export const MAX_EVENT_DAYS = 7;

const END_OF_DAY = '23:59';
const ONE_HOUR_MS = 60 * 60 * 1000;
// The same rule as on the backend
const URL_REGEXP = /^https?:\/\/\S+$/;

const EMPTY_LOCATION = {
  place: false,
  online: false,
  address: '',
  latitude: null,
  longitude: null,
  onlineLink: ''
};

const pad = (value) => String(value).padStart(2, '0');

// Local date as YYYY-MM-DD (format of <input type="date">)
export const formatDate = (date) =>
  `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

// Local time as HH:mm (format of <input type="time">)
export const formatTime = (date) => `${pad(date.getHours())}:${pad(date.getMinutes())}`;

const addDays = (dateString, amount) => {
  const date = new Date(`${dateString}T00:00`);
  if (Number.isNaN(date.getTime())) {
    return formatDate(new Date());
  }
  date.setDate(date.getDate() + amount);
  return formatDate(date);
};

/**
 * Default day: starts in one hour and lasts one hour
 */
export const createDefaultDay = () => {
  const start = new Date(Date.now() + ONE_HOUR_MS);
  const end = new Date(start.getTime() + ONE_HOUR_MS);
  const date = formatDate(start);
  return {
    ...EMPTY_LOCATION,
    date,
    startTime: formatTime(start),
    endTime: formatDate(end) === date ? formatTime(end) : END_OF_DAY,
    allDay: false
  };
};

/**
 * Changes the number of days: removes the last ones or adds new ones
 * (a new day is the next date after the last one with the same time
 * and an empty location)
 */
export const resizeDays = (days, count) => {
  if (count <= days.length) {
    return days.slice(0, count);
  }
  const result = [...days];
  while (result.length < count) {
    const last = result[result.length - 1];
    result.push({
      ...EMPTY_LOCATION,
      date: addDays(last.date, 1),
      startTime: last.startTime,
      endTime: last.endTime,
      allDay: last.allDay
    });
  }
  return result;
};

/**
 * Times that are really used for the day: for "All day" they are fixed,
 * and for today the start is the current time
 */
export const getEffectiveTimes = (day, now = new Date()) => {
  if (!day.allDay) {
    return { startTime: day.startTime, endTime: day.endTime };
  }
  const startTime = day.date === formatDate(now) ? formatTime(now) : '00:00';
  return { startTime, endTime: END_OF_DAY };
};

/**
 * Returns the i18n key of the date/time error or an empty string if they are valid
 */
export const validateDay = (day, now = new Date()) => {
  if (!day.date) {
    return 'events.create.error.date-required';
  }
  if (day.date < formatDate(now)) {
    return 'events.create.error.date-past';
  }
  const { startTime, endTime } = getEffectiveTimes(day, now);
  if (!startTime || !endTime) {
    return 'events.create.error.time-required';
  }
  if (day.date === formatDate(now) && startTime < formatTime(now)) {
    return 'events.create.error.time-past';
  }
  if (endTime <= startTime) {
    return 'events.create.error.time-order';
  }
  return '';
};

/**
 * Returns i18n keys of the place / online errors (empty strings if there are none)
 */
export const validateDayLocation = (day) => {
  const errors = { type: '', address: '', link: '' };
  if (!day.place && !day.online) {
    errors.type = 'events.create.error.type-required';
  }
  if (day.place && !day.address.trim()) {
    errors.address = 'events.create.error.address-required';
  }
  if (day.online && !URL_REGEXP.test(day.onlineLink.trim())) {
    errors.link = 'events.create.error.link-invalid';
  }
  return errors;
};

/**
 * Converts the day of the form to the format of the backend
 */
export const toPayloadDay = (day, now = new Date()) => {
  const { startTime, endTime } = getEffectiveTimes(day, now);
  return {
    startDate: new Date(`${day.date}T${startTime}`).toISOString(),
    finishDate: new Date(`${day.date}T${endTime}`).toISOString(),
    allDay: day.allDay,
    address: day.place ? day.address.trim() : null,
    latitude: day.place ? day.latitude : null,
    longitude: day.place ? day.longitude : null,
    onlineLink: day.online ? day.onlineLink.trim() : null
  };
};
