import type { PostInteractionKind } from "./database.types";
import { getSupabase } from "./supabase";

export type PostInteractions = {
	liked: string[];
	reposted: string[];
	saved: string[];
};

export const EMPTY_INTERACTIONS: PostInteractions = {
	liked: [],
	reposted: [],
	saved: [],
};

export async function fetchPostInteractions(
	actor: string,
): Promise<PostInteractions> {
	const { data, error } = await getSupabase()
		.from("post_interactions")
		.select("post_id, kind, created_at")
		.eq("actor", actor.trim())
		.order("created_at", { ascending: false });

	if (error) throw new Error(error.message);

	const interactions: PostInteractions = {
		liked: [],
		reposted: [],
		saved: [],
	};
	for (const row of data) {
		if (row.kind === "like") interactions.liked.push(row.post_id);
		else if (row.kind === "repost") interactions.reposted.push(row.post_id);
		else if (row.kind === "save") interactions.saved.push(row.post_id);
	}
	return interactions;
}

export async function setPostInteraction(
	postId: string,
	actor: string,
	kind: PostInteractionKind,
	active: boolean,
) {
	const { error } = await getSupabase().rpc("set_post_interaction", {
		target_post: postId,
		actor_name: actor,
		interaction_kind: kind,
		active,
	});
	if (error) throw new Error(error.message);
}
