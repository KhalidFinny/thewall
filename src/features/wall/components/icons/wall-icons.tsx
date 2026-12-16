type IconProps = {
	className?: string;
	filled?: boolean;
};

const baseStroke = {
	fill: "none",
	stroke: "currentColor",
	strokeWidth: 1.8,
	strokeLinecap: "round" as const,
	strokeLinejoin: "round" as const,
};

export function ImageIcon({ className }: IconProps) {
	return (
		<svg
			viewBox="0 0 24 24"
			{...baseStroke}
			aria-hidden="true"
			className={className}
		>
			<rect x="3" y="4" width="18" height="16" rx="2" />
			<circle cx="8.5" cy="9.5" r="1.5" />
			<path d="m21 15-5-5L5 20" />
		</svg>
	);
}

export function VideoIcon({ className }: IconProps) {
	return (
		<svg
			viewBox="0 0 24 24"
			{...baseStroke}
			aria-hidden="true"
			className={className}
		>
			<rect x="3" y="5" width="14" height="14" rx="2" />
			<path d="m17 10 4-2v8l-4-2" />
		</svg>
	);
}

export function SendIcon({ className }: IconProps) {
	return (
		<svg
			viewBox="0 0 24 24"
			{...baseStroke}
			aria-hidden="true"
			className={className}
		>
			<path d="M22 2 11 13" />
			<path d="M22 2 15 22l-4-9-9-4Z" />
		</svg>
	);
}

export function SpinnerIcon({ className }: IconProps) {
	return (
		<svg
			viewBox="0 0 24 24"
			{...baseStroke}
			aria-hidden="true"
			className={className}
		>
			<path d="M21 12a9 9 0 1 1-6.2-8.56" />
		</svg>
	);
}

export function CloseIcon({ className }: IconProps) {
	return (
		<svg
			viewBox="0 0 24 24"
			{...baseStroke}
			aria-hidden="true"
			className={className}
		>
			<path d="M18 6 6 18" />
			<path d="m6 6 12 12" />
		</svg>
	);
}

export function CommentIcon({ className }: IconProps) {
	return (
		<svg
			viewBox="0 0 24 24"
			{...baseStroke}
			aria-hidden="true"
			className={className}
		>
			<path d="M21 11.5a8.4 8.4 0 0 1-9 8.4 8.9 8.9 0 0 1-3.9-.9L3 21l1.9-4.9A8.4 8.4 0 0 1 3 11.5a8.4 8.4 0 0 1 9-8.4 8.4 8.4 0 0 1 9 8.4Z" />
		</svg>
	);
}

export function RepostIcon({ className }: IconProps) {
	return (
		<svg
			viewBox="0 0 24 24"
			{...baseStroke}
			aria-hidden="true"
			className={className}
		>
			<path d="m17 2 4 4-4 4" />
			<path d="M3 11v-1a4 4 0 0 1 4-4h14" />
			<path d="m7 22-4-4 4-4" />
			<path d="M21 13v1a4 4 0 0 1-4 4H3" />
		</svg>
	);
}

export function HeartIcon({ className, filled = false }: IconProps) {
	return (
		<svg
			viewBox="0 0 24 24"
			{...baseStroke}
			aria-hidden="true"
			fill={filled ? "currentColor" : "none"}
			className={className}
		>
			<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0 0-7.8Z" />
		</svg>
	);
}

export function BookmarkIcon({ className, filled = false }: IconProps) {
	return (
		<svg
			viewBox="0 0 24 24"
			{...baseStroke}
			aria-hidden="true"
			fill={filled ? "currentColor" : "none"}
			className={className}
		>
			<path d="M19 21 12 16l-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2Z" />
		</svg>
	);
}

export function EditIcon({ className }: IconProps) {
	return (
		<svg
			viewBox="0 0 24 24"
			{...baseStroke}
			aria-hidden="true"
			className={className}
		>
			<path d="M12 20h9" />
			<path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4Z" />
		</svg>
	);
}

export function HomeIcon({ className }: IconProps) {
	return (
		<svg
			viewBox="0 0 24 24"
			{...baseStroke}
			aria-hidden="true"
			className={className}
		>
			<path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1Z" />
		</svg>
	);
}

export function SearchIcon({ className }: IconProps) {
	return (
		<svg
			viewBox="0 0 24 24"
			{...baseStroke}
			aria-hidden="true"
			className={className}
		>
			<circle cx="11" cy="11" r="7" />
			<path d="m20 20-3.5-3.5" />
		</svg>
	);
}

export function ReelsIcon({ className }: IconProps) {
	return (
		<svg
			viewBox="0 0 24 24"
			{...baseStroke}
			aria-hidden="true"
			className={className}
		>
			<rect x="3" y="4" width="18" height="16" rx="2" />
			<path d="m10 9 5 3-5 3Z" />
		</svg>
	);
}

export function PeopleIcon({ className }: IconProps) {
	return (
		<svg
			viewBox="0 0 24 24"
			{...baseStroke}
			aria-hidden="true"
			className={className}
		>
			<circle cx="9" cy="8" r="3.5" />
			<path d="M2.5 20a6.5 6.5 0 0 1 13 0" />
			<path d="M16 5.5a3.5 3.5 0 0 1 0 7" />
			<path d="M18.5 20a6.5 6.5 0 0 0-3-5.4" />
		</svg>
	);
}

export function ShareIcon({ className }: IconProps) {
	return (
		<svg
			viewBox="0 0 24 24"
			{...baseStroke}
			aria-hidden="true"
			className={className}
		>
			<circle cx="18" cy="5" r="3" />
			<circle cx="6" cy="12" r="3" />
			<circle cx="18" cy="19" r="3" />
			<path d="m8.6 10.5 6.8-4" />
			<path d="m8.6 13.5 6.8 4" />
		</svg>
	);
}

export function CheckIcon({ className }: IconProps) {
	return (
		<svg
			viewBox="0 0 24 24"
			{...baseStroke}
			aria-hidden="true"
			className={className}
		>
			<path d="M20 6 9 17l-5-5" />
		</svg>
	);
}

export function LogOutIcon({ className }: IconProps) {
	return (
		<svg
			viewBox="0 0 24 24"
			{...baseStroke}
			aria-hidden="true"
			className={className}
		>
			<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
			<path d="m16 17 5-5-5-5" />
			<path d="M21 12H9" />
		</svg>
	);
}

export function UserIcon({ className }: IconProps) {
	return (
		<svg
			viewBox="0 0 24 24"
			{...baseStroke}
			aria-hidden="true"
			className={className}
		>
			<circle cx="12" cy="8" r="4" />
			<path d="M4 20a8 8 0 0 1 16 0" />
		</svg>
	);
}

export function ChevronDownIcon({ className }: IconProps) {
	return (
		<svg
			viewBox="0 0 24 24"
			{...baseStroke}
			aria-hidden="true"
			className={className}
		>
			<path d="m6 9 6 6 6-6" />
		</svg>
	);
}

export function ChevronLeftIcon({ className }: IconProps) {
	return (
		<svg
			viewBox="0 0 24 24"
			{...baseStroke}
			aria-hidden="true"
			className={className}
		>
			<path d="m15 18-6-6 6-6" />
		</svg>
	);
}

export function ChevronRightIcon({ className }: IconProps) {
	return (
		<svg
			viewBox="0 0 24 24"
			{...baseStroke}
			aria-hidden="true"
			className={className}
		>
			<path d="m9 18 6-6-6-6" />
		</svg>
	);
}
