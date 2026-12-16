"use client";

import {
	type ChangeEvent,
	type FormEvent,
	useEffect,
	useRef,
	useState,
} from "react";
import { Button } from "@/shared/components/ui/button";
import { Textarea } from "@/shared/components/ui/textarea";
import { useToast } from "@/shared/components/ui/toast";
import { cn } from "@/shared/utils/cn";
import type { MediaType } from "../../lib/database.types";
import {
	describeMediaFile,
	MAX_ATTACHMENTS,
	MEDIA_ACCEPT,
	MEDIA_ERROR_MESSAGE,
	validateMediaFile,
} from "../../lib/media";
import { POST_MAX_LENGTH } from "../../lib/post";
import {
	CloseIcon,
	ImageIcon,
	SendIcon,
	SpinnerIcon,
	VideoIcon,
} from "../icons/wall-icons";

type SelectedMedia = {
	file: File;
	previewUrl: string;
	type: MediaType;
};

type WallComposerProps = {
	onShare: (body: string, mediaFiles: File[]) => Promise<void>;
};

export function WallComposer({ onShare }: WallComposerProps) {
	const [body, setBody] = useState("");
	const [media, setMedia] = useState<SelectedMedia[]>([]);
	const [isSubmitting, setIsSubmitting] = useState(false);
	const { toast } = useToast();
	const fileInputRef = useRef<HTMLInputElement>(null);
	const previewUrlsRef = useRef<Set<string>>(new Set());

	const remaining = POST_MAX_LENGTH - body.length;
	const isSubmitDisabled =
		(body.trim().length === 0 && media.length === 0) || isSubmitting;

	useEffect(() => {
		const urls = previewUrlsRef.current;
		return () => {
			for (const url of urls) URL.revokeObjectURL(url);
			urls.clear();
		};
	}, []);

	function removeMedia(index: number) {
		const target = media[index];
		if (target) {
			URL.revokeObjectURL(target.previewUrl);
			previewUrlsRef.current.delete(target.previewUrl);
		}
		setMedia((current) =>
			current.filter((_, itemIndex) => itemIndex !== index),
		);
	}

	function clearMedia() {
		for (const url of previewUrlsRef.current) URL.revokeObjectURL(url);
		previewUrlsRef.current.clear();
		setMedia([]);
	}

	function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
		const files = Array.from(event.target.files ?? []);
		if (files.length === 0) return;

		if (media.length + files.length > MAX_ATTACHMENTS) {
			toast({
				variant: "warning",
				title: "Attachment limit reached",
				description: `You can add up to ${MAX_ATTACHMENTS} attachments.`,
			});
			return;
		}

		const selected: SelectedMedia[] = [];
		for (const file of files) {
			const invalid = validateMediaFile(file);
			const info = describeMediaFile(file);
			if (invalid || !info) {
				toast({
					variant: "warning",
					title: "Attachment not added",
					description: invalid ?? MEDIA_ERROR_MESSAGE,
				});
				for (const item of selected) URL.revokeObjectURL(item.previewUrl);
				return;
			}
			const previewUrl = URL.createObjectURL(file);
			previewUrlsRef.current.add(previewUrl);
			selected.push({ file, previewUrl, type: info.type });
		}

		setMedia((current) => [...current, ...selected]);
	}

	async function handleSubmit(event: FormEvent<HTMLFormElement>) {
		event.preventDefault();
		const trimmed = body.trim();
		if ((!trimmed && media.length === 0) || isSubmitting) return;

		setIsSubmitting(true);
		try {
			await onShare(
				trimmed,
				media.map((item) => item.file),
			);
			setBody("");
			clearMedia();
			toast({
				variant: "success",
				title: "Post shared",
				description: "Your message is live on the wall.",
			});
		} catch (submitError) {
			toast({
				variant: "error",
				title: "Could not share post",
				description:
					submitError instanceof Error && submitError.message
						? submitError.message
						: "Please try again.",
			});
		} finally {
			setIsSubmitting(false);
		}
	}

	return (
		<section
			aria-label="Share a message"
			className="rounded-xl border border-dashed border-wall-dash bg-wall-wash p-3 transition-colors focus-within:border-solid focus-within:border-ring focus-within:ring-[3px] focus-within:ring-ring/20"
		>
			<form onSubmit={handleSubmit}>
				<Textarea
					value={body}
					onChange={(event) => setBody(event.target.value)}
					onKeyDown={(event) => {
						if (event.key === "Enter" && (event.metaKey || event.ctrlKey)) {
							event.preventDefault();
							event.currentTarget.form?.requestSubmit();
						}
					}}
					maxLength={POST_MAX_LENGTH}
					rows={3}
					placeholder="What's on your mind?"
					aria-label="Write a message"
					className="min-h-20 resize-none border-0 bg-transparent px-2 py-2 text-[15px] leading-relaxed shadow-none focus-visible:border-0 focus-visible:ring-0"
				/>

				{media.length > 0 ? (
					<div className="mx-1 mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
						{media.map((item, index) => (
							<figure
								key={item.previewUrl}
								className="relative aspect-square overflow-hidden rounded-lg border border-border bg-card"
							>
								{item.type === "image" ? (
									/* biome-ignore lint/performance/noImgElement: local blob preview has no fixed dimensions */
									<img
										src={item.previewUrl}
										alt={`Selected attachment ${index + 1}`}
										className="h-full w-full object-cover"
									/>
								) : (
									<video
										src={item.previewUrl}
										muted
										playsInline
										preload="metadata"
										aria-label={`Selected video ${index + 1}`}
										className="h-full w-full bg-black object-cover"
									/>
								)}
								<Button
									type="button"
									variant="ghost"
									className="absolute right-1 top-1 h-8 w-8 rounded-full bg-card/90 p-0 text-muted-foreground shadow-sm hover:bg-card hover:text-foreground"
									onClick={() => removeMedia(index)}
									disabled={isSubmitting}
									aria-label={`Remove attachment ${index + 1}`}
									title="Remove attachment"
								>
									<CloseIcon className="h-4 w-4" />
								</Button>
							</figure>
						))}
					</div>
				) : null}

				<div className="mt-2 flex items-center justify-between gap-2 px-1">
					<span
						className={cn(
							"text-xs",
							remaining <= 20
								? "font-medium text-primary"
								: "text-muted-foreground",
						)}
					>
						{remaining} characters remaining
					</span>
					<div className="flex items-center gap-1">
						<input
							ref={fileInputRef}
							type="file"
							multiple
							accept={MEDIA_ACCEPT}
							className="sr-only"
							onChange={handleFileChange}
							disabled={isSubmitting || media.length >= MAX_ATTACHMENTS}
							aria-label="Add photos or videos"
						/>
						<Button
							type="button"
							variant="ghost"
							className="h-11 w-11 rounded-full p-0 text-primary hover:bg-secondary"
							onClick={() => {
								if (!fileInputRef.current) return;
								fileInputRef.current.value = "";
								fileInputRef.current.click();
							}}
							disabled={isSubmitting || media.length >= MAX_ATTACHMENTS}
							aria-label={
								media.length >= MAX_ATTACHMENTS
									? "Attachment limit reached"
									: "Add photos or videos"
							}
							title={
								media.length >= MAX_ATTACHMENTS
									? `Up to ${MAX_ATTACHMENTS} attachments`
									: "Add photos or videos"
							}
						>
							{media.some((item) => item.type === "video") ? (
								<VideoIcon className="h-5 w-5" />
							) : (
								<ImageIcon className="h-5 w-5" />
							)}
						</Button>
						<Button
							type="submit"
							disabled={isSubmitDisabled}
							aria-label={isSubmitting ? "Sharing" : "Share"}
							title="Share"
							className="h-11 w-11 rounded-full p-0 disabled:bg-secondary disabled:text-muted-foreground disabled:opacity-100"
						>
							{isSubmitting ? (
								<SpinnerIcon className="h-4 w-4 animate-spin" />
							) : (
								<SendIcon className="h-4 w-4" />
							)}
						</Button>
					</div>
				</div>
			</form>
		</section>
	);
}
