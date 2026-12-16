import type { Post, PostMedia } from "./database.types";

export const POST_MAX_LENGTH = 280;
export const AUTHOR_MAX_LENGTH = 60;
export const FEED_LIMIT = 50;
export const MAX_ATTACHMENTS = 4;

export function normalizeBody(value: string): string {
	return value.trim();
}

export function isValidPostInput(
	author: string,
	body: string,
	hasMedia = false,
): boolean {
	const trimmedAuthor = author.trim();
	const trimmedBody = normalizeBody(body);
	return (
		trimmedAuthor.length > 0 &&
		trimmedAuthor.length <= AUTHOR_MAX_LENGTH &&
		trimmedBody.length <= POST_MAX_LENGTH &&
		(trimmedBody.length > 0 || hasMedia)
	);
}

function isMediaUrl(url: string): boolean {
	return (
		url.startsWith("https://") ||
		(url.startsWith("/") &&
			!url.startsWith("//") &&
			/^\/[A-Za-z0-9._/-]+$/.test(url))
	);
}

function isMediaItem(value: unknown): value is PostMedia {
	return (
		typeof value === "object" &&
		value !== null &&
		"url" in value &&
		typeof value.url === "string" &&
		isMediaUrl(value.url) &&
		"type" in value &&
		(value.type === "image" || value.type === "video")
	);
}

export function isPostRecord(value: unknown): value is Post {
	if (typeof value !== "object" || value === null) return false;

	const media = "media" in value ? value.media : undefined;
	const lastCommentAuthor =
		"last_comment_author" in value ? value.last_comment_author : undefined;
	const lastCommentBody =
		"last_comment_body" in value ? value.last_comment_body : undefined;

	return (
		"id" in value &&
		typeof value.id === "string" &&
		"author" in value &&
		typeof value.author === "string" &&
		"body" in value &&
		typeof value.body === "string" &&
		"created_at" in value &&
		typeof value.created_at === "string" &&
		"likes" in value &&
		typeof value.likes === "number" &&
		"dislikes" in value &&
		typeof value.dislikes === "number" &&
		"reposts" in value &&
		typeof value.reposts === "number" &&
		"comment_count" in value &&
		typeof value.comment_count === "number" &&
		Array.isArray(media) &&
		media.length <= MAX_ATTACHMENTS &&
		media.every(isMediaItem) &&
		(lastCommentAuthor === null || typeof lastCommentAuthor === "string") &&
		(lastCommentBody === null || typeof lastCommentBody === "string")
	);
}
