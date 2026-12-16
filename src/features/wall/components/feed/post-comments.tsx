"use client";

import {
	type FormEvent,
	useCallback,
	useEffect,
	useRef,
	useState,
} from "react";
import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
import { useToast } from "@/shared/components/ui/toast";
import { cn } from "@/shared/utils/cn";
import {
	createComment,
	fetchComments,
	isCommentRecord,
	setCommentLike,
} from "../../lib/comments";
import type { Comment } from "../../lib/database.types";
import { POST_MAX_LENGTH } from "../../lib/post";
import { initialsFromName } from "../../lib/profile";
import { formatRelativeTime } from "../../lib/relative-time";
import { getSupabase } from "../../lib/supabase";
import { HeartIcon, SendIcon, SpinnerIcon } from "../icons/wall-icons";

type PostCommentsProps = {
	postId: string;
	author: string;
};

export function PostComments({ postId, author }: PostCommentsProps) {
	const [comments, setComments] = useState<Comment[] | null>(null);
	const [likedCommentIds, setLikedCommentIds] = useState<Set<string>>(
		() => new Set(),
	);
	const likedCommentIdsRef = useRef<Set<string>>(new Set());
	const { toast } = useToast();
	const [draft, setDraft] = useState("");
	const [isSubmitting, setIsSubmitting] = useState(false);
	const [isComposerOpen, setIsComposerOpen] = useState(true);

	const applyLikedIds = useCallback((next: Set<string>) => {
		likedCommentIdsRef.current = next;
		setLikedCommentIds(next);
	}, []);

	useEffect(() => {
		let cancelled = false;

		fetchComments(postId, author)
			.then(({ comments: list, likedIds }) => {
				if (cancelled) return;
				setComments(list);
				applyLikedIds(new Set(likedIds));
			})
			.catch((fetchError) => {
				console.error(fetchError);
				if (!cancelled) {
					setComments([]);
					toast({
						variant: "error",
						title: "Could not load comments",
						description: "Please try again.",
					});
				}
			});

		const channel = getSupabase()
			.channel(`post-comments-${postId}`)
			.on(
				"postgres_changes",
				{
					event: "INSERT",
					schema: "public",
					table: "comments",
					filter: `post_id=eq.${postId}`,
				},
				(payload) => {
					const incoming = payload.new;
					if (!isCommentRecord(incoming)) return;
					setComments((current) => {
						const list = current ?? [];
						if (list.some((comment) => comment.id === incoming.id)) {
							return list;
						}
						return [...list, incoming];
					});
				},
			)
			.on(
				"postgres_changes",
				{
					event: "UPDATE",
					schema: "public",
					table: "comments",
					filter: `post_id=eq.${postId}`,
				},
				(payload) => {
					const incoming = payload.new;
					if (!isCommentRecord(incoming)) return;
					setComments((current) =>
						(current ?? []).map((comment) =>
							comment.id === incoming.id ? incoming : comment,
						),
					);
				},
			)
			.subscribe();

		return () => {
			cancelled = true;
			void getSupabase().removeChannel(channel);
		};
	}, [postId, author, applyLikedIds, toast]);

	async function toggleCommentLike(commentId: string) {
		if (commentId.startsWith("pending-")) return;
		const alreadyLiked = likedCommentIdsRef.current.has(commentId);
		const nextLiked = new Set(likedCommentIdsRef.current);
		if (alreadyLiked) nextLiked.delete(commentId);
		else nextLiked.add(commentId);
		const delta = alreadyLiked ? -1 : 1;
		const previous = likedCommentIdsRef.current;

		applyLikedIds(nextLiked);
		setComments((current) =>
			(current ?? []).map((comment) =>
				comment.id === commentId
					? { ...comment, likes: Math.max(0, comment.likes + delta) }
					: comment,
			),
		);

		try {
			await setCommentLike(commentId, author, !alreadyLiked);
			toast({
				variant: "success",
				title: alreadyLiked ? "Comment like removed" : "Comment liked",
			});
		} catch (likeError) {
			console.error(likeError);
			applyLikedIds(previous);
			setComments((current) =>
				(current ?? []).map((comment) =>
					comment.id === commentId
						? { ...comment, likes: Math.max(0, comment.likes - delta) }
						: comment,
				),
			);
			toast({
				variant: "error",
				title: "Could not update comment like",
				description: "Please try again.",
			});
		}
	}

	async function handleSubmit(event: FormEvent<HTMLFormElement>) {
		event.preventDefault();
		const trimmed = draft.trim();
		if (!trimmed || isSubmitting) return;

		const pendingId = `pending-${crypto.randomUUID()}`;
		const optimistic: Comment = {
			id: pendingId,
			post_id: postId,
			author,
			body: trimmed,
			likes: 0,
			created_at: new Date().toISOString(),
		};

		setIsSubmitting(true);
		setDraft("");
		setIsComposerOpen(false);
		setComments((current) => [...(current ?? []), optimistic]);
		try {
			const comment = await createComment(postId, author, trimmed);
			if (comment) {
				setComments((current) => {
					const list = current ?? [];
					if (list.some((item) => item.id === comment.id)) {
						return list.filter((item) => item.id !== pendingId);
					}
					let replaced = false;
					const next = list.map((item) => {
						if (item.id === pendingId && !replaced) {
							replaced = true;
							return comment;
						}
						return item;
					});
					return replaced ? next : [...next, comment];
				});
			}
			toast({
				variant: "success",
				title: "Comment posted",
			});
		} catch (submitError) {
			console.error(submitError);
			setComments((current) =>
				(current ?? []).filter((item) => item.id !== pendingId),
			);
			setDraft(trimmed);
			setIsComposerOpen(true);
			toast({
				variant: "error",
				title: "Could not post comment",
				description: "Please try again.",
			});
		} finally {
			setIsSubmitting(false);
		}
	}

	return (
		<div className="mt-3 border-t border-border/70 pt-3">
			{comments === null ? (
				<p className="text-xs text-muted-foreground">Loading comments...</p>
			) : comments.length === 0 ? (
				<p className="text-xs text-muted-foreground">No comments yet.</p>
			) : (
				<ul className="space-y-3">
					{comments.map((comment) => {
						const liked = likedCommentIds.has(comment.id);
						const isPending = comment.id.startsWith("pending-");
						return (
							<li key={comment.id} className="flex items-start gap-2.5">
								<span
									aria-hidden="true"
									className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-border bg-secondary text-[11px] font-semibold text-primary"
								>
									{initialsFromName(comment.author)}
								</span>
								<div className="min-w-0 flex-1">
									<div className="flex flex-wrap items-baseline gap-x-2">
										<span className="break-words text-[13px] font-semibold text-primary">
											{comment.author}
										</span>
										<time
											dateTime={comment.created_at}
											className="text-xs text-muted-foreground"
											suppressHydrationWarning
										>
											{formatRelativeTime(comment.created_at)}
										</time>
									</div>
									<p className="mt-0.5 whitespace-pre-wrap break-words text-sm leading-relaxed text-foreground">
										{comment.body}
									</p>
									<Button
										type="button"
										variant="ghost"
										aria-label={`Like comment by ${comment.author}${
											comment.likes > 0 ? `, ${comment.likes}` : ""
										}`}
										title="Like comment"
										aria-pressed={liked}
										disabled={isPending}
										onClick={() => void toggleCommentLike(comment.id)}
										className={cn(
											"mt-1 h-7 min-w-7 gap-1 rounded-full px-2 text-xs text-muted-foreground hover:bg-secondary hover:text-primary disabled:opacity-60",
											liked && "text-primary",
										)}
									>
										<HeartIcon filled={liked} className="h-3.5 w-3.5" />
										{comment.likes > 0 ? (
											<span className="tabular-nums">{comment.likes}</span>
										) : null}
									</Button>
								</div>
							</li>
						);
					})}
				</ul>
			)}

			{isComposerOpen ? (
				<form className="mt-3 flex items-center gap-2" onSubmit={handleSubmit}>
					<Input
						value={draft}
						onChange={(event) => setDraft(event.target.value)}
						maxLength={POST_MAX_LENGTH}
						placeholder="Write a comment..."
						aria-label="Write a comment"
						className="h-11 border-border bg-wall-wash"
					/>
					<Button
						type="submit"
						disabled={draft.trim().length === 0 || isSubmitting}
						aria-label={isSubmitting ? "Posting comment" : "Post comment"}
						title="Post comment"
						className="h-11 w-11 shrink-0 rounded-full p-0 disabled:bg-secondary disabled:text-muted-foreground disabled:opacity-100"
					>
						{isSubmitting ? (
							<SpinnerIcon className="h-4 w-4 animate-spin" />
						) : (
							<SendIcon className="h-4 w-4" />
						)}
					</Button>
				</form>
			) : null}
		</div>
	);
}
