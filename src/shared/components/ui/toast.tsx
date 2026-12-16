"use client";

import {
	createContext,
	type ReactNode,
	useCallback,
	useContext,
	useEffect,
	useMemo,
	useRef,
	useState,
} from "react";
import { cn } from "@/shared/utils/cn";

export type ToastVariant = "success" | "error" | "warning" | "info";

type ToastOptions = {
	title: string;
	description?: string;
	variant?: ToastVariant;
	duration?: number;
};

type ToastItem = ToastOptions & {
	id: string;
	variant: ToastVariant;
	duration: number;
};

type ToastContextValue = {
	toast: (options: ToastOptions) => void;
	dismissToast: (id: string) => void;
};

const MAX_TOASTS = 4;
const DEFAULT_DURATION = 3500;
const ERROR_DURATION = 5000;

const ToastContext = createContext<ToastContextValue | null>(null);

const VARIANT_STYLES: Record<ToastVariant, { iconWrap: string; icon: string }> =
	{
		success: {
			iconWrap: "bg-emerald-50 text-emerald-700",
			icon: "text-emerald-700",
		},
		error: {
			iconWrap: "bg-red-50 text-destructive",
			icon: "text-destructive",
		},
		warning: {
			iconWrap: "bg-amber-50 text-amber-700",
			icon: "text-amber-700",
		},
		info: {
			iconWrap: "bg-secondary text-primary",
			icon: "text-primary",
		},
	};

function ToastIcon({ variant }: { variant: ToastVariant }) {
	if (variant === "success") {
		return (
			<svg
				viewBox="0 0 24 24"
				fill="none"
				stroke="currentColor"
				strokeWidth="2"
				strokeLinecap="round"
				strokeLinejoin="round"
				aria-hidden="true"
				className="h-4 w-4"
			>
				<path d="M20 6 9 17l-5-5" />
			</svg>
		);
	}
	if (variant === "error") {
		return (
			<svg
				viewBox="0 0 24 24"
				fill="none"
				stroke="currentColor"
				strokeWidth="2"
				strokeLinecap="round"
				strokeLinejoin="round"
				aria-hidden="true"
				className="h-4 w-4"
			>
				<circle cx="12" cy="12" r="9" />
				<path d="M12 8v5" />
				<path d="M12 16h.01" />
			</svg>
		);
	}
	if (variant === "warning") {
		return (
			<svg
				viewBox="0 0 24 24"
				fill="none"
				stroke="currentColor"
				strokeWidth="2"
				strokeLinecap="round"
				strokeLinejoin="round"
				aria-hidden="true"
				className="h-4 w-4"
			>
				<path d="M10.3 3.9 2.4 17.5A2 2 0 0 0 4.1 20.5h15.8a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z" />
				<path d="M12 9v4" />
				<path d="M12 17h.01" />
			</svg>
		);
	}
	return (
		<svg
			viewBox="0 0 24 24"
			fill="none"
			stroke="currentColor"
			strokeWidth="2"
			strokeLinecap="round"
			strokeLinejoin="round"
			aria-hidden="true"
			className="h-4 w-4"
		>
			<circle cx="12" cy="12" r="9" />
			<path d="M12 11v5" />
			<path d="M12 8h.01" />
		</svg>
	);
}

export function ToastProvider({ children }: { children: ReactNode }) {
	const [toasts, setToasts] = useState<ToastItem[]>([]);
	const timersRef = useRef<Map<string, number>>(new Map());

	const dismissToast = useCallback((id: string) => {
		const timer = timersRef.current.get(id);
		if (timer) {
			window.clearTimeout(timer);
			timersRef.current.delete(id);
		}
		setToasts((current) => current.filter((item) => item.id !== id));
	}, []);

	useEffect(() => {
		const timers = timersRef.current;
		return () => {
			for (const timer of timers.values()) window.clearTimeout(timer);
			timers.clear();
		};
	}, []);

	const toast = useCallback((options: ToastOptions) => {
		const variant = options.variant ?? "info";
		const id = crypto.randomUUID();
		const duration =
			options.duration ??
			(variant === "error" ? ERROR_DURATION : DEFAULT_DURATION);

		setToasts((current) => [
			...current.slice(-(MAX_TOASTS - 1)),
			{
				...options,
				id,
				variant,
				duration,
			},
		]);

		const timer = window.setTimeout(() => {
			timersRef.current.delete(id);
			setToasts((current) => current.filter((item) => item.id !== id));
		}, duration);
		timersRef.current.set(id, timer);
	}, []);

	const value = useMemo(() => ({ toast, dismissToast }), [toast, dismissToast]);

	return (
		<ToastContext.Provider value={value}>
			{children}
			<section
				aria-label="Notifications"
				className="pointer-events-none fixed inset-x-4 bottom-4 z-50 flex flex-col items-center gap-2 sm:inset-x-auto sm:bottom-6 sm:right-6 sm:items-end"
			>
				{toasts.map((item) => {
					const styles = VARIANT_STYLES[item.variant];
					return (
						<div
							key={item.id}
							role={item.variant === "error" ? "alert" : "status"}
							className="wall-toast-enter pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-xl border border-border bg-card p-3.5 text-foreground shadow-lg"
						>
							<span
								className={cn(
									"mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg",
									styles.iconWrap,
								)}
							>
								<ToastIcon variant={item.variant} />
							</span>
							<div className="min-w-0 flex-1">
								<p className="text-sm font-semibold text-foreground">
									{item.title}
								</p>
								{item.description ? (
									<p className="mt-0.5 break-words text-xs leading-relaxed text-muted-foreground">
										{item.description}
									</p>
								) : null}
							</div>
							<button
								type="button"
								aria-label="Dismiss notification"
								title="Dismiss"
								onClick={() => dismissToast(item.id)}
								className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-muted-foreground outline-none transition-colors hover:bg-secondary hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/40"
							>
								<svg
									viewBox="0 0 24 24"
									fill="none"
									stroke="currentColor"
									strokeWidth="2"
									strokeLinecap="round"
									aria-hidden="true"
									className="h-4 w-4"
								>
									<path d="M18 6 6 18" />
									<path d="m6 6 12 12" />
								</svg>
							</button>
						</div>
					);
				})}
			</section>
		</ToastContext.Provider>
	);
}

export function useToast(): ToastContextValue {
	const context = useContext(ToastContext);
	if (!context) {
		throw new Error("useToast must be used inside ToastProvider.");
	}
	return context;
}
