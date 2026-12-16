"use client";

import {
	type PointerEvent as ReactPointerEvent,
	useCallback,
	useEffect,
	useRef,
	useState,
} from "react";
import { Button } from "@/shared/components/ui/button";
import { useToast } from "@/shared/components/ui/toast";
import { PROFILE_PHOTO_ERROR_MESSAGE } from "../../lib/profile-photo";

const VIEWPORT_SIZE = 224;
const OUTPUT_SIZE = 512;
const MIN_ZOOM = 1;
const MAX_ZOOM = 3;

type PhotoCropProps = {
	file: File;
	onCancel: () => void;
	onApply: (dataUrl: string) => void;
};

type Dimensions = { width: number; height: number };
type Offset = { x: number; y: number };
type Point = { x: number; y: number };
type PanGesture = {
	type: "pan";
	pointerId: number;
	startX: number;
	startY: number;
	originX: number;
	originY: number;
};
type PinchGesture = {
	type: "pinch";
	startDistance: number;
	startZoom: number;
	sourceX: number;
	sourceY: number;
};
type Gesture = PanGesture | PinchGesture;

function clamp(value: number, min: number, max: number): number {
	return Math.min(max, Math.max(min, value));
}

function cropScale(dimensions: Dimensions, zoom: number): number {
	return (
		Math.max(
			VIEWPORT_SIZE / dimensions.width,
			VIEWPORT_SIZE / dimensions.height,
		) * zoom
	);
}

function offsetBounds(dimensions: Dimensions, zoom: number) {
	const scale = cropScale(dimensions, zoom);
	return {
		scale,
		maxX: Math.max(0, (dimensions.width * scale - VIEWPORT_SIZE) / 2),
		maxY: Math.max(0, (dimensions.height * scale - VIEWPORT_SIZE) / 2),
	};
}

export function PhotoCrop({ file, onCancel, onApply }: PhotoCropProps) {
	const [sourceUrl, setSourceUrl] = useState<string | null>(null);
	const [dimensions, setDimensions] = useState<Dimensions | null>(null);
	const [zoom, setZoom] = useState(MIN_ZOOM);
	const [offset, setOffset] = useState<Offset>({ x: 0, y: 0 });
	const { toast } = useToast();
	const imageRef = useRef<HTMLImageElement>(null);
	const viewportRef = useRef<HTMLFieldSetElement>(null);
	const dimensionsRef = useRef<Dimensions | null>(null);
	const zoomRef = useRef(MIN_ZOOM);
	const offsetRef = useRef<Offset>({ x: 0, y: 0 });
	const pointersRef = useRef<Map<number, Point>>(new Map());
	const gestureRef = useRef<Gesture | null>(null);

	const showPhotoError = useCallback(() => {
		toast({
			variant: "error",
			title: "Could not use photo",
			description: PROFILE_PHOTO_ERROR_MESSAGE,
		});
	}, [toast]);

	useEffect(() => {
		let cancelled = false;
		const reader = new FileReader();
		reader.onload = () => {
			if (cancelled || typeof reader.result !== "string") return;
			setSourceUrl(reader.result);
		};
		reader.onerror = () => {
			if (!cancelled) showPhotoError();
		};
		reader.readAsDataURL(file);
		setSourceUrl(null);
		setDimensions(null);
		setZoom(MIN_ZOOM);
		setOffset({ x: 0, y: 0 });
		dimensionsRef.current = null;
		zoomRef.current = MIN_ZOOM;
		offsetRef.current = { x: 0, y: 0 };
		pointersRef.current.clear();
		gestureRef.current = null;
		return () => {
			cancelled = true;
		};
	}, [file, showPhotoError]);

	const commitView = useCallback((nextZoom: number, nextOffset: Offset) => {
		const clampedZoom = clamp(nextZoom, MIN_ZOOM, MAX_ZOOM);
		const dims = dimensionsRef.current;
		let clampedOffset: Offset = { x: 0, y: 0 };
		if (dims) {
			const bounds = offsetBounds(dims, clampedZoom);
			clampedOffset = {
				x: clamp(nextOffset.x, -bounds.maxX, bounds.maxX),
				y: clamp(nextOffset.y, -bounds.maxY, bounds.maxY),
			};
		}
		zoomRef.current = clampedZoom;
		offsetRef.current = clampedOffset;
		setZoom(clampedZoom);
		setOffset(clampedOffset);
	}, []);

	const zoomAround = useCallback(
		(nextZoomRaw: number, focalX: number, focalY: number) => {
			const dims = dimensionsRef.current;
			if (!dims) return;

			const currentZoom = zoomRef.current;
			const currentBounds = offsetBounds(dims, currentZoom);
			const currentOffset = offsetRef.current;
			const currentLeft =
				(VIEWPORT_SIZE - dims.width * currentBounds.scale) / 2 +
				currentOffset.x;
			const currentTop =
				(VIEWPORT_SIZE - dims.height * currentBounds.scale) / 2 +
				currentOffset.y;
			const sourceX = (focalX - currentLeft) / currentBounds.scale;
			const sourceY = (focalY - currentTop) / currentBounds.scale;
			const nextZoom = clamp(nextZoomRaw, MIN_ZOOM, MAX_ZOOM);
			const nextBounds = offsetBounds(dims, nextZoom);

			commitView(nextZoom, {
				x:
					focalX -
					sourceX * nextBounds.scale -
					(VIEWPORT_SIZE - dims.width * nextBounds.scale) / 2,
				y:
					focalY -
					sourceY * nextBounds.scale -
					(VIEWPORT_SIZE - dims.height * nextBounds.scale) / 2,
			});
		},
		[commitView],
	);

	useEffect(() => {
		const viewport = viewportRef.current;
		if (!viewport) return;

		function handleWheel(event: WheelEvent) {
			if (!dimensionsRef.current) return;
			event.preventDefault();
			const rect = viewport?.getBoundingClientRect();
			if (!rect) return;
			const delta =
				event.deltaMode === 1
					? event.deltaY * 16
					: event.deltaMode === 2
						? event.deltaY * VIEWPORT_SIZE
						: event.deltaY;
			const focalX = clamp(event.clientX - rect.left, 0, VIEWPORT_SIZE);
			const focalY = clamp(event.clientY - rect.top, 0, VIEWPORT_SIZE);
			zoomAround(zoomRef.current * Math.exp(-delta * 0.0015), focalX, focalY);
		}

		viewport.addEventListener("wheel", handleWheel, { passive: false });
		return () => viewport.removeEventListener("wheel", handleWheel);
	}, [zoomAround]);

	const bounds = dimensions
		? offsetBounds(dimensions, zoom)
		: { scale: 1, maxX: 0, maxY: 0 };
	const displayWidth = dimensions
		? dimensions.width * bounds.scale
		: VIEWPORT_SIZE;
	const displayHeight = dimensions
		? dimensions.height * bounds.scale
		: VIEWPORT_SIZE;
	const imageLeft = (VIEWPORT_SIZE - displayWidth) / 2 + offset.x;
	const imageTop = (VIEWPORT_SIZE - displayHeight) / 2 + offset.y;

	function startPinch() {
		const dims = dimensionsRef.current;
		if (!dims) return;
		const points = Array.from(pointersRef.current.values());
		if (points.length < 2) return;
		const [first, second] = points;
		const midX = (first.x + second.x) / 2;
		const midY = (first.y + second.y) / 2;
		const startDistance = Math.max(
			1,
			Math.hypot(first.x - second.x, first.y - second.y),
		);
		const startZoom = zoomRef.current;
		const currentBounds = offsetBounds(dims, startZoom);
		const currentOffset = offsetRef.current;
		const left =
			(VIEWPORT_SIZE - dims.width * currentBounds.scale) / 2 + currentOffset.x;
		const top =
			(VIEWPORT_SIZE - dims.height * currentBounds.scale) / 2 + currentOffset.y;
		gestureRef.current = {
			type: "pinch",
			startDistance,
			startZoom,
			sourceX: (midX - left) / currentBounds.scale,
			sourceY: (midY - top) / currentBounds.scale,
		};
	}

	function handlePointerDown(event: ReactPointerEvent<HTMLFieldSetElement>) {
		if (!dimensionsRef.current) return;
		event.preventDefault();
		event.currentTarget.setPointerCapture(event.pointerId);
		const rect = event.currentTarget.getBoundingClientRect();
		const point = {
			x: event.clientX - rect.left,
			y: event.clientY - rect.top,
		};
		pointersRef.current.set(event.pointerId, point);
		const count = pointersRef.current.size;
		if (count === 1) {
			gestureRef.current = {
				type: "pan",
				pointerId: event.pointerId,
				startX: point.x,
				startY: point.y,
				originX: offsetRef.current.x,
				originY: offsetRef.current.y,
			};
		} else if (count === 2) {
			startPinch();
		}
	}

	function handlePointerMove(event: ReactPointerEvent<HTMLFieldSetElement>) {
		if (!pointersRef.current.has(event.pointerId)) return;
		const rect = event.currentTarget.getBoundingClientRect();
		const point = {
			x: event.clientX - rect.left,
			y: event.clientY - rect.top,
		};
		pointersRef.current.set(event.pointerId, point);

		const gesture = gestureRef.current;
		if (!gesture) return;

		if (gesture.type === "pan") {
			if (gesture.pointerId !== event.pointerId) return;
			commitView(zoomRef.current, {
				x: gesture.originX + point.x - gesture.startX,
				y: gesture.originY + point.y - gesture.startY,
			});
			return;
		}

		const dims = dimensionsRef.current;
		if (!dims) return;
		const points = Array.from(pointersRef.current.values());
		if (points.length < 2) return;
		const [first, second] = points;
		const midX = (first.x + second.x) / 2;
		const midY = (first.y + second.y) / 2;
		const distance = Math.max(
			1,
			Math.hypot(first.x - second.x, first.y - second.y),
		);
		const nextZoom = clamp(
			gesture.startZoom * (distance / gesture.startDistance),
			MIN_ZOOM,
			MAX_ZOOM,
		);
		const nextBounds = offsetBounds(dims, nextZoom);
		commitView(nextZoom, {
			x:
				midX -
				gesture.sourceX * nextBounds.scale -
				(VIEWPORT_SIZE - dims.width * nextBounds.scale) / 2,
			y:
				midY -
				gesture.sourceY * nextBounds.scale -
				(VIEWPORT_SIZE - dims.height * nextBounds.scale) / 2,
		});
	}

	function handlePointerUp(event: ReactPointerEvent<HTMLFieldSetElement>) {
		if (!pointersRef.current.has(event.pointerId)) return;
		pointersRef.current.delete(event.pointerId);
		if (event.currentTarget.hasPointerCapture(event.pointerId)) {
			event.currentTarget.releasePointerCapture(event.pointerId);
		}
		if (pointersRef.current.size === 1) {
			const remaining = Array.from(pointersRef.current.entries())[0];
			gestureRef.current = {
				type: "pan",
				pointerId: remaining[0],
				startX: remaining[1].x,
				startY: remaining[1].y,
				originX: offsetRef.current.x,
				originY: offsetRef.current.y,
			};
		} else if (pointersRef.current.size === 2) {
			startPinch();
		} else {
			gestureRef.current = null;
		}
	}

	function handleImageLoad(
		event: React.SyntheticEvent<HTMLImageElement, Event>,
	) {
		const next = {
			width: event.currentTarget.naturalWidth,
			height: event.currentTarget.naturalHeight,
		};
		if (!next.width || !next.height) {
			showPhotoError();
			return;
		}
		dimensionsRef.current = next;
		setDimensions(next);
	}

	function handleApply() {
		const image = imageRef.current;
		const dims = dimensionsRef.current;
		if (!image || !dims) {
			showPhotoError();
			return;
		}

		const currentZoom = zoomRef.current;
		const currentOffset = offsetRef.current;
		const current = offsetBounds(dims, currentZoom);
		const dx = clamp(currentOffset.x, -current.maxX, current.maxX);
		const dy = clamp(currentOffset.y, -current.maxY, current.maxY);
		const left = (VIEWPORT_SIZE - dims.width * current.scale) / 2 + dx;
		const top = (VIEWPORT_SIZE - dims.height * current.scale) / 2 + dy;
		const sourceX = -left / current.scale;
		const sourceY = -top / current.scale;
		const sourceSize = VIEWPORT_SIZE / current.scale;
		const outputSize = Math.max(
			1,
			Math.min(OUTPUT_SIZE, Math.round(sourceSize)),
		);

		try {
			const canvas = document.createElement("canvas");
			canvas.width = outputSize;
			canvas.height = outputSize;
			const context = canvas.getContext("2d");
			if (!context) throw new Error(PROFILE_PHOTO_ERROR_MESSAGE);
			context.drawImage(
				image,
				sourceX,
				sourceY,
				sourceSize,
				sourceSize,
				0,
				0,
				outputSize,
				outputSize,
			);
			const dataUrl = canvas.toDataURL("image/jpeg", 0.85);
			if (!dataUrl.startsWith("data:image/")) {
				throw new Error(PROFILE_PHOTO_ERROR_MESSAGE);
			}
			onApply(dataUrl);
		} catch {
			showPhotoError();
		}
	}

	return (
		<div className="flex min-w-0 flex-1 flex-col gap-3">
			<div className="flex items-center justify-between gap-2">
				<p className="text-sm font-medium text-foreground">Crop photo</p>
				<span className="truncate text-xs text-muted-foreground">
					{file.name}
				</span>
			</div>

			<div className="flex justify-center">
				<div
					className="relative shrink-0"
					style={{ width: VIEWPORT_SIZE, height: VIEWPORT_SIZE }}
				>
					<fieldset
						ref={viewportRef}
						aria-label="Drag to reposition, pinch or scroll to scale"
						onPointerDown={handlePointerDown}
						onPointerMove={handlePointerMove}
						onPointerUp={handlePointerUp}
						onPointerCancel={handlePointerUp}
						className="absolute inset-0 m-0 min-w-0 cursor-grab touch-none select-none overflow-hidden rounded-xl border border-border bg-muted p-0 active:cursor-grabbing"
					>
						{sourceUrl ? (
							/* biome-ignore lint/performance/noImgElement: local blob crop preview has no fixed dimensions */
							<img
								ref={imageRef}
								src={sourceUrl}
								alt="Profile crop preview"
								draggable={false}
								onLoad={handleImageLoad}
								onError={() => showPhotoError()}
								className={
									dimensions
										? "pointer-events-none absolute max-w-none select-none"
										: "invisible h-full w-full"
								}
								style={
									dimensions
										? {
												width: displayWidth,
												height: displayHeight,
												left: imageLeft,
												top: imageTop,
											}
										: undefined
								}
							/>
						) : null}
					</fieldset>

					{dimensions ? (
						<div className="absolute bottom-2 right-2 flex items-center gap-1">
							<Button
								type="button"
								variant="outline"
								aria-label="Zoom out"
								title="Zoom out"
								onClick={() =>
									zoomAround(zoom / 1.25, VIEWPORT_SIZE / 2, VIEWPORT_SIZE / 2)
								}
								disabled={zoom <= MIN_ZOOM + 0.001}
								className="h-8 w-8 rounded-full border-border bg-card p-0 text-base leading-none text-foreground hover:bg-secondary"
							>
								<span aria-hidden="true">−</span>
							</Button>
							<Button
								type="button"
								variant="outline"
								aria-label="Zoom in"
								title="Zoom in"
								onClick={() =>
									zoomAround(zoom * 1.25, VIEWPORT_SIZE / 2, VIEWPORT_SIZE / 2)
								}
								disabled={zoom >= MAX_ZOOM - 0.001}
								className="h-8 w-8 rounded-full border-border bg-card p-0 text-base leading-none text-foreground hover:bg-secondary"
							>
								<span aria-hidden="true">+</span>
							</Button>
						</div>
					) : null}
				</div>
			</div>

			<p className="text-center text-xs text-muted-foreground">
				Drag to reposition. Pinch or scroll to scale.
			</p>

			<div className="flex gap-2">
				<Button
					type="button"
					className="h-11 flex-1"
					onClick={handleApply}
					disabled={!dimensions}
				>
					Apply crop
				</Button>
				<Button
					type="button"
					variant="outline"
					className="h-11 flex-1"
					onClick={onCancel}
				>
					Cancel
				</Button>
			</div>
		</div>
	);
}
