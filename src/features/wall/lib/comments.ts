import type { Comment } from "./database.types";
import { AUTHOR_MAX_LENGTH, POST_MAX_LENGTH } from "./post";
import { getSupabase } from "./supabase";

const COMMENT_COLUMNS = "id, post_id, author, body, likes, created_at";

export function isCommentRecord(value: unknown): value is Comment {
	return (
		typeof value === "object" &&
		value !== null &&
		"id" in value &&
		typeof value.id === "string" &&
		"post_id" in value &&
		typeof value.post_id === "string" &&
		"author" in value &&
		typeof value.author === "string" &&
		"body" in value &&
		typeof value.body === "string" &&
		"likes" in value &&
		typeof value.likes === "number" &&
		"created_at" in value &&
		typeof value.created_at === "string"
	);
}

export async function fetchComments(postId: string, actor: string) {
	const { data, error } = await getSupabase()
		.from("comments")
		.select(COMMENT_COLUMNS)
		.eq("post_id", postId)
		.order("created_at", { ascending: true })
		.limit(100);

	if (error) throw new Error(error.message);

	const likedIds: string[] = [];
	if (data.length > 0) {
		const { data: likes, error: likesError } = await getSupabase()
			.from("comment_likes")
			.select("comment_id")
			.eq("actor", actor.trim())
			.in(
				"comment_id",
				data.map((comment) => comment.id),
			);
		if (likesError) {
			console.error(likesError);
		} else if (likes) {
			for (const like of likes) likedIds.push(like.comment_id);
		}
	}

	return { comments: data, likedIds };
}

export async function createComment(
	postId: string,
	author: string,
	body: string,
) {
	const trimmedAuthor = author.trim().slice(0, AUTHOR_MAX_LENGTH);
	const trimmedBody = body.trim();
	if (
		!trimmedAuthor ||
		trimmedBody.length === 0 ||
		trimmedBody.length > POST_MAX_LENGTH
	) {
		throw new Error("Comment must be between 1 and 280 characters.");
	}

	const { data, error } = await getSupabase()
		.from("comments")
		.insert({ post_id: postId, author: trimmedAuthor, body: trimmedBody })
		.select(COMMENT_COLUMNS)
		.single();

	if (error) throw new Error(error.message);
	return data;
}

export async function setCommentLike(
	commentId: string,
	actor: string,
	active: boolean,
) {
	const { error } = await getSupabase().rpc("set_comment_like", {
		target_comment: commentId,
		actor_name: actor,
		active,
	});
	if (error) throw new Error(error.message);
}
