"use client";

import { useEffect, useState } from "react";
import { Button } from "@/shared/components/ui/button";
import { useToast } from "@/shared/components/ui/toast";
import type { Post } from "../../lib/database.types";
import { initialsFromName } from "../../lib/profile";

const FOLLOWING_STORAGE_KEY = "my-wall/following/v1";

type FriendSuggestionsProps = {
	posts: Post[];
	profileName: string;
};

export function FriendSuggestions({
	posts,
	profileName,
}: FriendSuggestionsProps) {
	const [following, setFollowing] = useState<string[]>([]);
	const { toast } = useToast();

	useEffect(() => {
		try {
			const raw = window.localStorage.getItem(FOLLOWING_STORAGE_KEY);
			if (!raw) return;
			const parsed: unknown = JSON.parse(raw);
			if (!Array.isArray(parsed)) return;
			setFollowing(
				parsed.filter((item): item is string => typeof item === "string"),
			);
		} catch {
			// Start with no follows when storage is unavailable.
		}
	}, []);

	const suggestions = Array.from(
		new Set(
			posts
				.map((post) => post.author)
				.filter((author) => author !== profileName),
		),
	).slice(0, 8);

	function toggleFollow(author: string) {
		const wasFollowing = following.includes(author);
		const next = wasFollowing
			? following.filter((name) => name !== author)
			: [...following, author];
		setFollowing(next);
		try {
			window.localStorage.setItem(FOLLOWING_STORAGE_KEY, JSON.stringify(next));
		} catch {
			toast({
				variant: "warning",
				title: "Follow not saved",
				description: "It will stay for this session only.",
			});
		}
		toast({
			variant: "success",
			title: wasFollowing ? `Unfollowed ${author}` : `Following ${author}`,
		});
	}

	return (
		<aside className="hidden xl:sticky xl:top-20 xl:block xl:self-start">
			<section className="flex flex-col rounded-lg border border-border bg-card p-5">
				<h2 className="text-sm font-semibold text-primary">
					Friend suggestions
				</h2>

				{suggestions.length === 0 ? (
					<p className="mt-3 text-sm text-muted-foreground">
						People who post on the wall will show up here.
					</p>
				) : (
					<ul className="mt-4 space-y-5">
						{suggestions.map((author) => {
							const isFollowing = following.includes(author);
							return (
								<li key={author} className="flex items-center gap-3">
									<span
										aria-hidden="true"
										className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-border bg-secondary text-xs font-semibold text-primary"
									>
										{initialsFromName(author)}
									</span>
									<div className="min-w-0 flex-1">
										<p className="truncate text-sm font-semibold text-foreground">
											{author}
										</p>
										<p className="text-xs text-muted-foreground">
											Posted on your wall
										</p>
									</div>
									<Button
										type="button"
										variant={isFollowing ? "outline" : "default"}
										className="h-11 shrink-0 px-3 text-xs"
										aria-pressed={isFollowing}
										onClick={() => toggleFollow(author)}
									>
										{isFollowing ? "Following" : "Follow"}
									</Button>
								</li>
							);
						})}
					</ul>
				)}
			</section>
		</aside>
	);
}
