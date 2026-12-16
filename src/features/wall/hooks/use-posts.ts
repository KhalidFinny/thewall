"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useToast } from "@/shared/components/ui/toast";
import type { Post } from "../lib/database.types";
import {
	EMPTY_INTERACTIONS,
	fetchPostInteractions,
	type PostInteractions,
	setPostInteraction,
} from "../lib/interactions";
import { uploadWallMedia } from "../lib/media";
import { FEED_LIMIT, isPostRecord } from "../lib/post";
import { createPost, fetchLatestPosts } from "../lib/posts";
import { getSupabase } from "../lib/supabase";

export function usePosts(
	initialPosts: Post[],
	initialError: string | null,
	actor: string,
) {
	const [posts, setPosts] = useState<Post[]>(initialPosts);
	const [feedError, setFeedError] = useState<string | null>(initialError);
	const [interactions, setInteractions] =
		useState<PostInteractions>(EMPTY_INTERACTIONS);
	const interactionsRef = useRef<PostInteractions>(EMPTY_INTERACTIONS);
	const { toast } = useToast();

	useEffect(() => {
		let cancelled = false;
		interactionsRef.current = EMPTY_INTERACTIONS;
		setInteractions(EMPTY_INTERACTIONS);

		fetchPostInteractions(actor)
			.then((next) => {
				if (cancelled) return;
				interactionsRef.current = next;
				setInteractions(next);
			})
			.catch((error) => {
				console.error(error);
				if (!cancelled) {
					toast({
						variant: "error",
						title: "Could not load your activity",
						description: "Likes, reposts, and saves may be out of date.",
					});
				}
			});

		return () => {
			cancelled = true;
		};
	}, [actor, toast]);

	const applyInteractions = useCallback((next: PostInteractions) => {
		interactionsRef.current = next;
		setInteractions(next);
	}, []);

	const addPost = useCallback((incoming: Post) => {
		setPosts((current) => {
			if (current.some((post) => post.id === incoming.id)) return current;
			return [incoming, ...current].slice(0, FEED_LIMIT);
		});
	}, []);

	const updatePost = useCallback((incoming: Post) => {
		setPosts((current) =>
			current.map((post) => (post.id === incoming.id ? incoming : post)),
		);
	}, []);

	const changeCounts = useCallback(
		(postId: string, changes: { likes?: number; reposts?: number }) => {
			setPosts((current) =>
				current.map((post) =>
					post.id === postId
						? {
								...post,
								likes: Math.max(0, post.likes + (changes.likes ?? 0)),
								reposts: Math.max(0, post.reposts + (changes.reposts ?? 0)),
							}
						: post,
				),
			);
		},
		[],
	);

	useEffect(() => {
		const channel = getSupabase()
			.channel("wall-posts")
			.on(
				"postgres_changes",
				{ event: "INSERT", schema: "public", table: "posts" },
				(payload) => {
					if (isPostRecord(payload.new)) addPost(payload.new);
				},
			)
			.on(
				"postgres_changes",
				{ event: "UPDATE", schema: "public", table: "posts" },
				(payload) => {
					if (isPostRecord(payload.new)) updatePost(payload.new);
				},
			)
			.subscribe();

		return () => {
			void getSupabase().removeChannel(channel);
		};
	}, [addPost, updatePost]);

	const renameAuthor = useCallback((previousName: string, nextName: string) => {
		setPosts((current) =>
			current.map((post) => ({
				...post,
				author: post.author === previousName ? nextName : post.author,
				last_comment_author:
					post.last_comment_author === previousName
						? nextName
						: post.last_comment_author,
			})),
		);
	}, []);

	const refresh = useCallback(async () => {
		try {
			const nextPosts = await fetchLatestPosts();
			setPosts(nextPosts);
			setFeedError(null);
		} catch (error) {
			console.error(error);
			setFeedError("Could not load the wall right now. Please try again.");
			toast({
				variant: "error",
				title: "Could not load the wall",
				description: "Please try again.",
			});
		}
	}, [toast]);

	const share = useCallback(
		async (author: string, body: string, mediaFiles: File[] = []) => {
			const media = await Promise.all(
				mediaFiles.map((file) => uploadWallMedia(file)),
			);
			const post = await createPost(author, body, media);
			if (post) addPost(post);
		},
		[addPost],
	);

	const likePost = useCallback(
		async (postId: string) => {
			const current = interactionsRef.current;
			const alreadyLiked = current.liked.includes(postId);
			const nextLiked = !alreadyLiked;
			const delta = nextLiked ? 1 : -1;
			const previous = current;
			const nextIds = nextLiked
				? [postId, ...current.liked.filter((id) => id !== postId)]
				: current.liked.filter((id) => id !== postId);

			applyInteractions({ ...current, liked: nextIds });
			changeCounts(postId, { likes: delta });
			try {
				await setPostInteraction(postId, actor, "like", nextLiked);
				toast({
					variant: "success",
					title: nextLiked ? "Post liked" : "Like removed",
				});
			} catch (error) {
				console.error(error);
				applyInteractions(previous);
				changeCounts(postId, { likes: -delta });
				toast({
					variant: "error",
					title: "Could not update like",
					description: "Please try again.",
				});
			}
		},
		[actor, applyInteractions, changeCounts, toast],
	);

	const repostPost = useCallback(
		async (postId: string) => {
			const current = interactionsRef.current;
			const alreadyReposted = current.reposted.includes(postId);
			const nextReposted = !alreadyReposted;
			const delta = nextReposted ? 1 : -1;
			const previous = current;
			const nextIds = nextReposted
				? [postId, ...current.reposted.filter((id) => id !== postId)]
				: current.reposted.filter((id) => id !== postId);

			applyInteractions({ ...current, reposted: nextIds });
			changeCounts(postId, { reposts: delta });
			try {
				await setPostInteraction(postId, actor, "repost", nextReposted);
				toast({
					variant: "success",
					title: nextReposted ? "Reposted" : "Repost removed",
				});
			} catch (error) {
				console.error(error);
				applyInteractions(previous);
				changeCounts(postId, { reposts: -delta });
				toast({
					variant: "error",
					title: "Could not update repost",
					description: "Please try again.",
				});
			}
		},
		[actor, applyInteractions, changeCounts, toast],
	);

	const savePost = useCallback(
		async (postId: string) => {
			const current = interactionsRef.current;
			const alreadySaved = current.saved.includes(postId);
			const nextSaved = !alreadySaved;
			const previous = current;
			const nextIds = nextSaved
				? [postId, ...current.saved.filter((id) => id !== postId)]
				: current.saved.filter((id) => id !== postId);

			applyInteractions({ ...current, saved: nextIds });
			try {
				await setPostInteraction(postId, actor, "save", nextSaved);
				toast({
					variant: "success",
					title: nextSaved ? "Post saved" : "Removed from saved",
				});
			} catch (error) {
				console.error(error);
				applyInteractions(previous);
				toast({
					variant: "error",
					title: "Could not update saved",
					description: "Please try again.",
				});
			}
		},
		[actor, applyInteractions, toast],
	);

	return {
		posts,
		feedError,
		refresh,
		renameAuthor,
		share,
		interactions,
		likePost,
		repostPost,
		savePost,
	};
}
