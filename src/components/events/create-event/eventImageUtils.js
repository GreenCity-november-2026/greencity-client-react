export const MAX_EVENT_IMAGES = 5;
export const MAX_IMAGE_SIZE_BYTES = 10 * 1024 * 1024;
export const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png'];

// Absolute paths: the form is opened at /events/create, so a relative path would break
export const GREENCITY_PICTURES = [1, 2, 3, 4, 5].map(
  (number) => `${process.env.PUBLIC_URL}/assets/img/events/event-picture-${number}.png`
);

let nextImageId = 1;

/**
 * Item of the picture list: an uploaded file (file + preview src)
 * or a proposed Greencity picture (only src, the file is loaded on publishing)
 */
export const createImageItem = ({ file = null, src, name }) => ({
  id: nextImageId++,
  file,
  src,
  name
});

export const createDefaultPictureItem = () =>
  createImageItem({
    src: GREENCITY_PICTURES[0],
    name: GREENCITY_PICTURES[0].split('/').pop()
  });

/**
 * Checks a file chosen by the user.
 * Returns the i18n key of the error or an empty string if the file is fine
 */
export const validateImageFile = (file) => {
  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
    return 'events.create.error.image-type';
  }
  if (file.size > MAX_IMAGE_SIZE_BYTES) {
    return 'events.create.error.image-size';
  }
  return '';
};

/**
 * Returns File objects ready to be sent: uploaded files are used as they are,
 * Greencity pictures are downloaded from the public folder
 */
export const resolveImageFiles = (items) =>
  Promise.all(
    items.map(async (item) => {
      if (item.file) {
        return item.file;
      }
      const response = await fetch(item.src);
      const blob = await response.blob();
      // The dev server answers with an HTML page when the picture file is missing
      if (!response.ok || !blob.type.startsWith('image/')) {
        throw new Error(`Picture ${item.src} could not be loaded`);
      }
      return new File([blob], item.name, { type: blob.type });
    })
  );
