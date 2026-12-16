import type { PostMedia } from "./database.types";
import {
	AUTHOR_MAX_LENGTH,
	FEED_LIMIT,
	isValidPostInput,
	MAX_ATTACHMENTS,
	normalizeBody,
} from "./post";
import { getSupabase } from "./supabase";

const POST_COLUMNS =
	"id, author, body, media, likes, dislikes, reposts, comment_count, last_comment_author, last_comment_body, created_at";

export async function fetchLatestPosts(limit: number = FEED_LIMIT) {
	const { data, error } = await getSupabase()
		.from("posts")
		.select(POST_COLUMNS)
		.order("created_at", { ascending: false })
		.limit(limit);

	if (error) throw new Error(error.message);
	return data;
}

export async function createPost(
	author: string,
	body: string,
	media: PostMedia[] = [],
) {
	const trimmedAuthor = author.trim().slice(0, AUTHOR_MAX_LENGTH);
	const trimmedBody = normalizeBody(body);
	if (media.length > MAX_ATTACHMENTS) {
		throw new Error("You can add up to 4 attachments.");
	}
	if (!isValidPostInput(trimmedAuthor, trimmedBody, media.length > 0)) {
		throw new Error("Write a message or add media.");
	}

	const { data, error } = await getSupabase()
		.from("posts")
		.insert({
			author: trimmedAuthor,
			body: trimmedBody,
			media,
		})
		.select(POST_COLUMNS)
		.single();

	if (error) throw new Error(error.message);
	return data;
}

export async function renameWallProfilePosts(
	previousName: string,
	nextName: string,
) {
	const { error } = await getSupabase().rpc("rename_wall_profile", {
		previous_name: previousName,
		next_name: nextName,
	});
	if (error) throw new Error(error.message);
}
