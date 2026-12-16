import type { MediaType } from "./database.types";
import { MAX_ATTACHMENTS } from "./post";
import { getSupabase } from "./supabase";

const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const MAX_VIDEO_BYTES = 20 * 1024 * 1024;
const MAX_IMAGE_EDGE = 1400;
const IMAGE_QUALITY = 0.82;
const MEDIA_BUCKET = "wall-media";

const MEDIA_MIME_EXTENSIONS: Record<
	string,
	{ type: MediaType; extension: string }
> = {
	"image/jpeg": { type: "image", extension: "jpg" },
	"image/png": { type: "image", extension: "png" },
	"image/webp": { type: "image", extension: "webp" },
	"image/gif": { type: "image", extension: "gif" },
	"video/mp4": { type: "video", extension: "mp4" },
	"video/webm": { type: "video", extension: "webm" },
	"video/quicktime": { type: "video", extension: "mov" },
};

export const MEDIA_ACCEPT = Object.keys(MEDIA_MIME_EXTENSIONS).join(",");
export const MEDIA_ERROR_MESSAGE =
	"Choose a JPG, PNG, WEBP, or GIF under 5 MB, or an MP4, WEBM, or MOV under 20 MB.";
export { MAX_ATTACHMENTS };

export type UploadedMedia = {
	url: string;
	type: MediaType;
};

export function describeMediaFile(
	file: File,
): { type: MediaType; extension: string } | null {
	return MEDIA_MIME_EXTENSIONS[file.type] ?? null;
}

export function validateMediaFile(file: File): string | null {
	const media = describeMediaFile(file);
	if (!media) return MEDIA_ERROR_MESSAGE;

	const maxBytes = media.type === "image" ? MAX_IMAGE_BYTES : MAX_VIDEO_BYTES;
	if (file.size > maxBytes) return MEDIA_ERROR_MESSAGE;
	return null;
}

function loadImage(source: string): Promise<HTMLImageElement> {
	return new Promise((resolve, reject) => {
		const image = new Image();
		image.onload = () => resolve(image);
		image.onerror = () => reject(new Error(MEDIA_ERROR_MESSAGE));
		image.src = source;
	});
}

async function optimizeImageFile(file: File): Promise<File> {
	if (file.type === "image/gif") return file;

	const objectUrl = URL.createObjectURL(file);
	try {
		const image = await loadImage(objectUrl);
		const longestEdge = Math.max(image.naturalWidth, image.naturalHeight);
		if (!longestEdge) return file;

		const scale = Math.min(1, MAX_IMAGE_EDGE / longestEdge);
		const width = Math.max(1, Math.round(image.naturalWidth * scale));
		const height = Math.max(1, Math.round(image.naturalHeight * scale));

		const canvas = document.createElement("canvas");
		canvas.width = width;
		canvas.height = height;
		const context = canvas.getContext("2d");
		if (!context) return file;

		context.drawImage(image, 0, 0, width, height);
		const blob = await new Promise<Blob | null>((resolve) =>
			canvas.toBlob(resolve, "image/webp", IMAGE_QUALITY),
		);
		if (!blob || blob.size >= file.size) return file;

		const baseName = file.name.replace(/\.[^.]+$/, "") || "image";
		return new File([blob], `${baseName}.webp`, { type: "image/webp" });
	} catch (error) {
		console.error(error);
		return file;
	} finally {
		URL.revokeObjectURL(objectUrl);
	}
}

export async function uploadWallMedia(file: File): Promise<UploadedMedia> {
	const invalid = validateMediaFile(file);
	if (invalid) throw new Error(invalid);

	const optimized = file.type.startsWith("image/")
		? await optimizeImageFile(file)
		: file;
	const media = describeMediaFile(optimized);
	if (!media) throw new Error(MEDIA_ERROR_MESSAGE);

	const path = `${crypto.randomUUID()}.${media.extension}`;
	const bucket = getSupabase().storage.from(MEDIA_BUCKET);
	const { error } = await bucket.upload(path, optimized, {
		contentType: optimized.type,
		cacheControl: "31536000",
		upsert: false,
	});

	if (error) throw new Error("Could not upload that file. Please try again.");

	const { data } = bucket.getPublicUrl(path);
	return { url: data.publicUrl, type: media.type };
}
