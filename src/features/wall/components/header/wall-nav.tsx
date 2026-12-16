"use client";

import {
	HomeIcon,
	PeopleIcon,
	ReelsIcon,
	SearchIcon,
} from "../icons/wall-icons";

const NAV_ITEMS = [
	{ label: "Home", Icon: HomeIcon },
	{ label: "Search", Icon: SearchIcon },
	{ label: "Reels", Icon: ReelsIcon },
	{ label: "Friends", Icon: PeopleIcon },
];

export function WallNav() {
	return (
		<nav
			aria-label="Showcase navigation"
			className="mx-auto flex items-center gap-0 sm:gap-1"
		>
			{NAV_ITEMS.map(({ label, Icon }) => (
				<button
					key={label}
					type="button"
					aria-label={label}
					title={label}
					className="flex h-10 w-10 items-center justify-center rounded-lg text-primary-foreground/85 outline-none transition-colors hover:bg-white/15 hover:text-primary-foreground active:scale-95 active:bg-white/25 focus-visible:bg-white/15 focus-visible:ring-2 focus-visible:ring-white/70 sm:h-11 sm:w-11"
				>
					<Icon className="h-5 w-5" />
				</button>
			))}
		</nav>
	);
}
