"use client";

import { cn } from "@/shared/utils/cn";

export type ProfileTab = "wall" | "images" | "liked" | "reposts";

const TABS: Array<{ id: ProfileTab; label: string }> = [
	{ id: "wall", label: "Wall" },
	{ id: "images", label: "Images" },
	{ id: "liked", label: "Liked" },
	{ id: "reposts", label: "Reposts" },
];

type ProfileTabsProps = {
	activeTab: ProfileTab;
	onChange: (tab: ProfileTab) => void;
};

export function ProfileTabs({ activeTab, onChange }: ProfileTabsProps) {
	return (
		<div
			role="tablist"
			aria-label="Profile sections"
			className="mt-4 flex gap-6 border-b border-border"
		>
			{TABS.map((tab) => (
				<button
					key={tab.id}
					id={`tab-${tab.id}`}
					type="button"
					role="tab"
					aria-selected={activeTab === tab.id}
					aria-controls={`panel-${tab.id}`}
					onClick={() => onChange(tab.id)}
					className={cn(
						"-mb-px h-11 border-b-2 px-0.5 text-sm font-semibold outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring/40",
						activeTab === tab.id
							? "border-primary text-primary"
							: "border-transparent text-muted-foreground hover:text-foreground",
					)}
				>
					{tab.label}
				</button>
			))}
		</div>
	);
}
