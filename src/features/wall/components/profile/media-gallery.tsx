"use client";

import { useState } from "react";
import type { Post } from "../../lib/database.types";
import { MediaLightbox } from "../media/media-lightbox";

type MediaGalleryProps = {
	posts: Post[];
};

export function MediaGallery({ posts }: MediaGalleryProps) {
	const [activeIndex, setActiveIndex] = useState<number | null>(null);
	const mediaItems = posts.flatMap((post) =>
		post.media.map((item, index) => ({
			...item,
			author: post.author,
			index,
		})),
	);

	if (mediaItems.length === 0) {
		return (
			<section className="mt-5 rounded-lg border border-border bg-card px-5 py-10 text-center">
				<p className="text-sm font-medium text-foreground">
					No photos or videos yet
				</p>
				<p className="mt-1 text-sm text-muted-foreground">
					Attach media to a post and it will show up here.
				</p>
			</section>
		);
	}

	return (
		<>
			<section
				aria-label="Shared media"
				className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3"
			>
				{mediaItems.map((item, index) => (
					<figure
						key={`${item.author}-${item.url}`}
						className="aspect-square overflow-hidden rounded-lg border border-border bg-wall-wash"
					>
						{item.type === "image" ? (
							<button
								type="button"
								aria-label={`Open attachment ${item.index + 1} shared by ${item.author} in viewer`}
								title="Open in viewer"
								onClick={() => setActiveIndex(index)}
								className="block h-full w-full cursor-zoom-in outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
							>
								{/* biome-ignore lint/performance/noImgElement: user uploads have unknown dimensions */}
								<img
									src={item.url}
									alt={`Attachment ${item.index + 1} shared by ${item.author}`}
									loading="lazy"
									decoding="async"
									className="h-full w-full object-cover motion-safe:transition-transform motion-safe:duration-200 motion-safe:hover:scale-[1.02]"
								/>
							</button>
						) : (
							/* biome-ignore lint/a11y/useMediaCaption: user uploads have no caption track */
							<video
								src={item.url}
								controls
								playsInline
								preload="metadata"
								aria-label={`Video shared by ${item.author}`}
								className="h-full w-full bg-black object-cover"
							/>
						)}
					</figure>
				))}
			</section>

			{activeIndex !== null ? (
				<MediaLightbox
					items={mediaItems}
					initialIndex={activeIndex}
					onClose={() => setActiveIndex(null)}
				/>
			) : null}
		</>
	);
}
