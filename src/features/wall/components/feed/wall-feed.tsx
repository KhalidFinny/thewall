"use client";

import { useState } from "react";
import { Button } from "@/shared/components/ui/button";
import type { Post } from "../../lib/database.types";
import { FeedEmpty } from "./feed-empty";
import { PostCard } from "./post-card";

type WallFeedProps = {
	posts: Post[];
	author: string;
	authorPhoto: string | null;
	error: string | null;
	onRetry: () => Promise<void>;
	likedIds: string[];
	repostedIds: string[];
	savedIds: string[];
	onLike: (postId: string) => void;
	onRepost: (postId: string) => void;
	onSave: (postId: string) => void;
	emptyTitle?: string;
	emptyBody?: string;
};

export function WallFeed({
	posts,
	author,
	authorPhoto,
	error,
	onRetry,
	likedIds,
	repostedIds,
	savedIds,
	onLike,
	onRepost,
	onSave,
	emptyTitle,
	emptyBody,
}: WallFeedProps) {
	const [isRetrying, setIsRetrying] = useState(false);

	async function handleRetry() {
		setIsRetrying(true);
		await onRetry();
		setIsRetrying(false);
	}

	if (error && posts.length === 0) {
		return (
			<section
				role="alert"
				className="mt-6 rounded-lg border border-border bg-card p-6"
			>
				<p className="text-sm font-medium text-foreground">
					Could not load the wall
				</p>
				<p className="mt-1 text-sm text-muted-foreground">{error}</p>
				<Button
					type="button"
					variant="outline"
					className="mt-4 h-11"
					onClick={handleRetry}
					disabled={isRetrying}
				>
					{isRetrying ? "Trying again..." : "Try again"}
				</Button>
			</section>
		);
	}

	if (posts.length === 0) {
		return (
			<section className="mt-6 rounded-lg border border-border bg-card px-4 sm:px-5">
				<FeedEmpty title={emptyTitle} body={emptyBody} />
			</section>
		);
	}

	return (
		<section aria-label="Wall messages" className="mt-6 space-y-4">
			{posts.map((post, index) => (
				<PostCard
					key={post.id}
					post={post}
					author={author}
					authorPhoto={authorPhoto}
					priority={index === 0}
					liked={likedIds.includes(post.id)}
					reposted={repostedIds.includes(post.id)}
					saved={savedIds.includes(post.id)}
					onLike={onLike}
					onRepost={onRepost}
					onSave={onSave}
				/>
			))}
		</section>
	);
}
