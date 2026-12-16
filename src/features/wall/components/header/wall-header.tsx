import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuLabel,
	DropdownMenuSeparator,
	DropdownMenuTrigger,
} from "@/shared/components/ui/dropdown-menu";
import { initialsFromName, type WallProfile } from "../../lib/profile";
import {
	ChevronDownIcon,
	EditIcon,
	LogOutIcon,
	ShareIcon,
	UserIcon,
} from "../icons/wall-icons";
import { WallNav } from "./wall-nav";

type WallHeaderProps = {
	profile?: Pick<WallProfile, "name" | "photo">;
	onViewProfile?: () => void;
	onEditProfile?: () => void;
	onCopyProfileLink?: () => void;
	onLogout?: () => void;
};

function ProfileAvatar({ photo, name }: Pick<WallProfile, "photo" | "name">) {
	return (
		<span className="flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-md border border-white/25 bg-white/15 text-[11px] font-semibold">
			{photo ? (
				/* biome-ignore lint/performance/noImgElement: profile photo is a local data URL */
				<img src={photo} alt="" className="h-full w-full object-cover" />
			) : (
				initialsFromName(name)
			)}
		</span>
	);
}

export function WallHeader({
	profile,
	onViewProfile,
	onEditProfile,
	onCopyProfileLink,
	onLogout,
}: WallHeaderProps) {
	return (
		<header className="sticky top-0 z-20 border-b border-white/15 bg-primary text-primary-foreground">
			<div className="mx-auto flex h-14 max-w-7xl items-center gap-1 px-3 sm:gap-3 sm:px-6">
				<span className="shrink-0 text-base font-bold tracking-tight sm:text-xl">
					THE WALL
				</span>

				<WallNav />

				{profile ? (
					<DropdownMenu>
						<DropdownMenuTrigger asChild>
							<button
								type="button"
								aria-label="Open profile menu"
								title="Profile menu"
								className="flex min-w-0 shrink-0 items-center gap-1.5 rounded-lg p-1 text-primary-foreground outline-none transition-colors hover:bg-white/15 focus-visible:ring-2 focus-visible:ring-white/70 data-[state=open]:bg-white/15"
							>
								<ProfileAvatar photo={profile.photo} name={profile.name} />
								<span className="hidden max-w-40 truncate text-sm font-medium sm:inline">
									{profile.name}
								</span>
								<ChevronDownIcon className="h-4 w-4 shrink-0 text-primary-foreground/80" />
							</button>
						</DropdownMenuTrigger>

						<DropdownMenuContent align="end" className="w-56">
							<DropdownMenuLabel>
								<span className="flex items-center gap-2.5">
									<span className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-border bg-secondary text-xs font-semibold text-primary">
										{profile.photo ? (
											/* biome-ignore lint/performance/noImgElement: profile photo is a local data URL */
											<img
												src={profile.photo}
												alt=""
												className="h-full w-full object-cover"
											/>
										) : (
											initialsFromName(profile.name)
										)}
									</span>
									<span className="min-w-0">
										<span className="block truncate text-sm font-semibold text-foreground">
											{profile.name}
										</span>
										<span className="block truncate text-xs font-normal text-muted-foreground">
											Your profile
										</span>
									</span>
								</span>
							</DropdownMenuLabel>
							<DropdownMenuSeparator />
							<DropdownMenuItem onSelect={onViewProfile}>
								<UserIcon className="h-4 w-4" />
								Profile
							</DropdownMenuItem>
							<DropdownMenuItem onSelect={onEditProfile}>
								<EditIcon className="h-4 w-4" />
								Edit profile
							</DropdownMenuItem>
							<DropdownMenuItem onSelect={onCopyProfileLink}>
								<ShareIcon className="h-4 w-4" />
								Copy profile link
							</DropdownMenuItem>
							<DropdownMenuSeparator />
							<DropdownMenuItem variant="destructive" onSelect={onLogout}>
								<LogOutIcon className="h-4 w-4" />
								Log out
							</DropdownMenuItem>
						</DropdownMenuContent>
					</DropdownMenu>
				) : null}
			</div>
		</header>
	);
}
