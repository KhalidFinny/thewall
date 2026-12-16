"use client";

import { useEffect, useState } from "react";
import { Button } from "@/shared/components/ui/button";
import type { MediaType } from "../../lib/database.types";
import {
	ChevronLeftIcon,
	ChevronRightIcon,
	CloseIcon,
} from "../icons/wall-icons";

export type MediaViewerItem = {
	url: string;
	type: MediaType;
	author: string;
	index: number;
};

type MediaLightboxProps = {
	items: MediaViewerItem[];
	initialIndex: number;
	onClose: () => void;
};

export function MediaLightbox({
	items,
	initialIndex,
	onClose,
}: MediaLightboxProps) {
	const [index, setIndex] = useState(initialIndex);
	const count = items.length;
	const item = items[Math.min(Math.max(index, 0), Math.max(count - 1, 0))];

	useEffect(() => {
		const previousOverflow = document.body.style.overflow;
		document.body.style.overflow = "hidden";

		function handleKeyDown(event: KeyboardEvent) {
			if (event.key === "Escape") {
				onClose();
				return;
			}
			if (count <= 1) return;
			if (event.key === "ArrowRight") {
				event.preventDefault();
				setIndex((current) => (current + 1) % count);
			} else if (event.key === "ArrowLeft") {
				event.preventDefault();
				setIndex((current) => (current - 1 + count) % count);
			}
		}

		window.addEventListener("keydown", handleKeyDown);
		return () => {
			window.removeEventListener("keydown", handleKeyDown);
			document.body.style.overflow = previousOverflow;
		};
	}, [count, onClose]);

	if (!item) return null;

	const label = `Attachment ${item.index + 1} shared by ${item.author}`;
	const navigationButton =
		"absolute top-1/2 z-20 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-wall-navy/70 p-0 text-white hover:bg-wall-navy";

	return (
		<div
			role="dialog"
			aria-modal="true"
			aria-label="Media viewer"
			className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-8"
		>
			<button
				type="button"
				aria-label="Close media viewer"
				title="Close"
				onClick={onClose}
				className="absolute inset-0 cursor-zoom-out bg-wall-navy/92"
			/>

			<Button
				type="button"
				variant="ghost"
				aria-label="Close media viewer"
				title="Close"
				onClick={onClose}
				autoFocus
				className="absolute right-4 top-4 z-20 h-11 w-11 rounded-full border border-white/20 bg-wall-navy/70 p-0 text-white hover:bg-wall-navy hover:text-white"
			>
				<CloseIcon className="h-5 w-5" />
			</Button>

			{count > 1 ? (
				<>
					<Button
						type="button"
						variant="ghost"
						aria-label="Previous media"
						title="Previous"
						onClick={() => setIndex((current) => (current - 1 + count) % count)}
						className={`${navigationButton} left-3 sm:left-5`}
					>
						<ChevronLeftIcon className="h-5 w-5" />
					</Button>
					<Button
						type="button"
						variant="ghost"
						aria-label="Next media"
						title="Next"
						onClick={() => setIndex((current) => (current + 1) % count)}
						className={`${navigationButton} right-3 sm:right-5`}
					>
						<ChevronRightIcon className="h-5 w-5" />
					</Button>
				</>
			) : null}

			<figure className="relative z-10 flex max-h-full max-w-full flex-col items-center">
				{item.type === "image" ? (
					/* biome-ignore lint/performance/noImgElement: user uploads have unknown dimensions */
					<img
						src={item.url}
						alt={label}
						className="max-h-[80vh] max-w-[90vw] rounded-lg object-contain shadow-2xl"
					/>
				) : (
					/* biome-ignore lint/a11y/useMediaCaption: user uploads have no caption track */
					<video
						src={item.url}
						controls
						playsInline
						preload="metadata"
						aria-label={label}
						className="max-h-[80vh] max-w-[90vw] rounded-lg bg-black"
					/>
				)}
				<figcaption className="mt-3 flex items-center gap-2 text-xs text-white/85">
					<span className="font-semibold">{item.author}</span>
					{count > 1 ? (
						<span className="tabular-nums">
							{index + 1} / {count}
						</span>
					) : null}
				</figcaption>
			</figure>
		</div>
	);
}
