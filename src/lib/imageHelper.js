export const DEFAULT_ROOM_IMAGE =
  'https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=1200&q=80';

/**
 * Returns an array of valid image URLs for any room object
 */
export function getRoomImages(room) {
  if (!room) return [DEFAULT_ROOM_IMAGE];

  let list = [];

  if (Array.isArray(room.images) && room.images.length > 0) {
    list = room.images.filter(Boolean);
  } else if (typeof room.images === 'string' && room.images.startsWith('[')) {
    try {
      list = JSON.parse(room.images);
    } catch {
      list = [];
    }
  }

  if (list.length === 0 && room.image_url) {
    list = [room.image_url];
  }

  return list.length > 0 ? list : [DEFAULT_ROOM_IMAGE];
}

/**
 * Returns the primary cover image URL for a room
 */
export function getPrimaryRoomImage(room) {
  const images = getRoomImages(room);
  return images[0] || DEFAULT_ROOM_IMAGE;
}