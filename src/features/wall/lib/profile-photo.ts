const PROFILE_PHOTO_TYPES = new Set([
	"image/jpeg",
	"image/png",
	"image/webp",
	"image/gif",
]);
const MAX_PROFILE_PHOTO_BYTES = 5 * 1024 * 1024;

export const PROFILE_PHOTO_ACCEPT = "image/jpeg,image/png,image/webp,image/gif";
export const PROFILE_PHOTO_ERROR_MESSAGE =
	"Choose a JPG, PNG, WEBP, or GIF under 5 MB.";

export function validateProfilePhoto(file: File): string | null {
	if (
		!PROFILE_PHOTO_TYPES.has(file.type) ||
		file.size > MAX_PROFILE_PHOTO_BYTES
	) {
		return PROFILE_PHOTO_ERROR_MESSAGE;
	}
	return null;
}
