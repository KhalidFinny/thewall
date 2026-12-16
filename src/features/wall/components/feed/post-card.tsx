"use client";

import { memo, useState } from "react";
import { Button } from "@/shared/components/ui/button";
import { useCopyLink } from "@/shared/hooks/use-copy-link";
import { cn } from "@/shared/utils/cn";
import type { Post, PostMedia } from "../../lib/database.types";
import { initialsFromName } from "../../lib/profile";
import { formatRelativeTime } from "../../lib/relative-time";
import {
	BookmarkIcon,
	CheckIcon,
	CommentIcon,
	HeartIcon,
	RepostIcon,
	ShareIcon,
} from "../icons/wall-icons";
import { MediaLightbox } from "../media/media-lightbox";
import { PostComments } from "./post-comments";

type PostCardProps = {
	post: Post;
	author: string;
	authorPhoto: string | null;
	priority: boolean;
	liked: boolean;
	reposted: boolean;
	saved: boolean;
	onLike: (postId: string) => void;
	onRepost: (postId: string) => void;
	onSave: (postId: string) => void;
};

const actionButton =
	"h-11 min-w-11 gap-1.5 rounded-full px-3 text-muted-foreground hover:bg-secondary hover:text-primary";

type PostMediaProps = {
	media: PostMedia;
	author: string;
	index: number;
	compact: boolean;
	priority: boolean;
	onOpen?: () => void;
};

function PostMediaItem({
	media,
	author,
	index,
	compact,
	priority,
	onOpen,
}: PostMediaProps) {
	const label = `Attachment ${index + 1} shared by ${author}`;
	const className = compact
		? "h-full w-full object-cover"
		: "block w-full rounded-lg border border-border";

	if (media.type === "image") {
		const image = (
			/* biome-ignore lint/performance/noImgElement: user uploads have unknown dimensions */
			<img
				src={media.url}
				alt={label}
				loading={priority ? "eager" : "lazy"}
				fetchPriority={priority ? "high" : "auto"}
				decoding="async"
				className={
					compact
						? className
						: "block max-h-[480px] w-auto max-w-full rounded-lg border border-border"
				}
			/>
		);
		if (onOpen) {
			return (
				<button
					type="button"
					aria-label={`Open ${label} in viewer`}
					title="Open in viewer"
					onClick={onOpen}
					className={
						compact
							? "block h-full w-full cursor-zoom-in outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
							: "mt-4 block max-w-full cursor-zoom-in rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
					}
				>
					{image}
				</button>
			);
		}
		return <div className={compact ? "h-full w-full" : "mt-4"}>{image}</div>;
	}

	return (
		/* biome-ignore lint/a11y/useMediaCaption: user uploads have no caption track */
		<video
			src={media.url}
			controls
			playsInline
			preload="metadata"
			aria-label={label}
			className={compact ? className : `${className} mt-4 bg-black`}
		/>
	);
}

function PostCardComponent({
	post,
	author,
	authorPhoto,
	priority,
	liked,
	reposted,
	saved,
	onLike,
	onRepost,
	onSave,
}: PostCardProps) {
	const [isThreadOpen, setIsThreadOpen] = useState(false);
	const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
	const { copied, copyLink } = useCopyLink();
	const viewerItems = post.media.map((item, index) => ({
		...item,
		author: post.author,
		index,
	}));
	const threadId = `post-thread-${post.id}`;
	const hasBody = post.body.trim().length > 0;
	const hasPreviewComment =
		!isThreadOpen &&
		post.comment_count > 0 &&
		Boolean(post.last_comment_body?.trim());

	return (
		<>
			<article
				id={`post-${post.id}`}
				className="wall-card-enter scroll-mt-24 rounded-lg border border-border bg-card px-5 py-5 transition-colors duration-200 hover:border-wall-dash sm:px-6 sm:py-6"
			>
				<div className="flex items-start gap-3">
					<span
						aria-hidden="true"
						className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-border bg-secondary text-xs font-semibold text-primary"
					>
						{post.author === author && authorPhoto ? (
							/* biome-ignore lint/performance/noImgElement: profile photo is a local data URL */
							<img
								src={authorPhoto}
								alt=""
								decoding="async"
								className="h-full w-full object-cover"
							/>
						) : (
							initialsFromName(post.author)
						)}
					</span>

					<div className="min-w-0 flex-1">
						<div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
							<span className="break-words text-[15px] font-semibold text-primary">
								{post.author}
							</span>
							<time
								dateTime={post.created_at}
								className="shrink-0 text-xs text-muted-foreground"
								suppressHydrationWarning
							>
								{formatRelativeTime(post.created_at)}
							</time>
						</div>

						{hasBody ? (
							<p className="mt-2 whitespace-pre-wrap break-words text-base leading-relaxed text-foreground">
								{post.body}
							</p>
						) : null}

						{post.media.length === 1 ? (
							<div>
								<PostMediaItem
									media={post.media[0]}
									author={post.author}
									index={0}
									compact={false}
									priority={priority}
									onOpen={
										post.media[0].type === "image"
											? () => setLightboxIndex(0)
											: undefined
									}
								/>
							</div>
						) : null}

						{post.media.length > 1 ? (
							<div className={cn("mt-4 grid gap-2", "grid-cols-2")}>
								{post.media.map((item, index) => (
									<div
										key={item.url}
										className="aspect-square overflow-hidden rounded-lg border border-border bg-wall-wash"
									>
										<PostMediaItem
											media={item}
											author={post.author}
											index={index}
											compact
											priority={priority && index === 0}
											onOpen={
												item.type === "image"
													? () => setLightboxIndex(index)
													: undefined
											}
										/>
									</div>
								))}
							</div>
						) : null}

						{hasPreviewComment ? (
							<button
								type="button"
								onClick={() => setIsThreadOpen(true)}
								aria-label={`View comment thread, ${post.comment_count} ${
									post.comment_count === 1 ? "comment" : "comments"
								}`}
								className="mt-3 flex w-full items-start gap-2 rounded-lg border border-border/70 bg-wall-wash px-3 py-2 text-left transition-colors hover:border-wall-dash hover:bg-secondary"
							>
								<span className="min-w-0 flex-1 text-xs leading-relaxed text-muted-foreground">
									<span className="font-semibold text-primary">
										{post.last_comment_author ?? "Someone"}
									</span>{" "}
									<span className="line-clamp-2 break-words">
										{post.last_comment_body}
									</span>
								</span>
								<span className="shrink-0 pt-0.5 text-xs font-medium text-primary">
									{post.comment_count > 1
										? `View all ${post.comment_count}`
										: "View comment"}
								</span>
							</button>
						) : null}

						<div className="mt-4 flex items-center gap-1 border-t border-border/70 pt-3">
							<Button
								type="button"
								variant="ghost"
								aria-label={`Comment${
									post.comment_count > 0 ? `, ${post.comment_count}` : ""
								}`}
								title="Comment"
								aria-expanded={isThreadOpen}
								aria-controls={threadId}
								onClick={() => setIsThreadOpen((open) => !open)}
								className={cn(actionButton, isThreadOpen && "text-primary")}
							>
								<CommentIcon className="h-[18px] w-[18px]" />
								{post.comment_count > 0 ? (
									<span className="text-xs tabular-nums">
										{post.comment_count}
									</span>
								) : null}
							</Button>

							<Button
								type="button"
								variant="ghost"
								aria-label={`Repost${
									post.reposts > 0 ? `, ${post.reposts}` : ""
								}`}
								title="Repost"
								aria-pressed={reposted}
								onClick={() => onRepost(post.id)}
								className={cn(actionButton, reposted && "text-primary")}
							>
								<RepostIcon className="h-[18px] w-[18px]" />
								{post.reposts > 0 ? (
									<span className="text-xs tabular-nums">{post.reposts}</span>
								) : null}
							</Button>

							<Button
								type="button"
								variant="ghost"
								aria-label={`Like${post.likes > 0 ? `, ${post.likes}` : ""}`}
								title="Like"
								aria-pressed={liked}
								onClick={() => onLike(post.id)}
								className={cn(actionButton, liked && "text-primary")}
							>
								<HeartIcon filled={liked} className="h-[18px] w-[18px]" />
								{post.likes > 0 ? (
									<span className="text-xs tabular-nums">{post.likes}</span>
								) : null}
							</Button>

							<Button
								type="button"
								variant="ghost"
								aria-label="Save"
								title="Save"
								aria-pressed={saved}
								onClick={() => onSave(post.id)}
								className={cn(
									actionButton,
									"ml-auto px-3",
									saved && "text-primary",
								)}
							>
								<BookmarkIcon filled={saved} className="h-[18px] w-[18px]" />
							</Button>

							<Button
								type="button"
								variant="ghost"
								aria-label={copied ? "Link copied" : "Share link"}
								title={copied ? "Link copied" : "Share link"}
								onClick={() => {
									const url = `${window.location.origin}${window.location.pathname}#post-${post.id}`;
									void copyLink(url, "Post link copied");
								}}
								className={cn(actionButton, copied && "text-primary")}
							>
								{copied ? (
									<>
										<CheckIcon className="h-[18px] w-[18px]" />
										<span className="text-xs">Copied</span>
									</>
								) : (
									<ShareIcon className="h-[18px] w-[18px]" />
								)}
							</Button>
						</div>

						{isThreadOpen ? (
							<div id={threadId}>
								<PostComments postId={post.id} author={author} />
							</div>
						) : null}
					</div>
				</div>
			</article>

			{lightboxIndex !== null ? (
				<MediaLightbox
					items={viewerItems}
					initialIndex={lightboxIndex}
					onClose={() => setLightboxIndex(null)}
				/>
			) : null}
		</>
	);
}

export const PostCard = memo(PostCardComponent);
