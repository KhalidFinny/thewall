import { initialsFromName, type WallProfile } from "../../lib/profile";

type ProfileCardProps = {
	profile: WallProfile;
};

export function ProfileCard({ profile }: ProfileCardProps) {
	const details = [
		{ label: "About", value: profile.about },
		{ label: "Work", value: profile.work },
		{ label: "Networks", value: profile.networks },
		{ label: "Current City", value: profile.city },
	];

	return (
		<aside className="hidden flex-col gap-4 lg:sticky lg:top-20 lg:flex lg:self-start">
			<div className="relative aspect-square w-28 shrink-0 sm:w-36 lg:w-full">
				{profile.photo ? (
					/* biome-ignore lint/performance/noImgElement: profile photo is a local data URL */
					<img
						src={profile.photo}
						alt={profile.name}
						className="h-full w-full rounded-xl border border-border object-cover"
					/>
				) : (
					<div
						aria-hidden="true"
						className="flex h-full w-full items-center justify-center rounded-xl border border-border bg-secondary text-3xl font-semibold tracking-wide text-primary sm:text-4xl lg:text-5xl"
					>
						{initialsFromName(profile.name)}
					</div>
				)}
				{!profile.photo ? (
					<span className="sr-only">Placeholder profile photo</span>
				) : null}
			</div>

			<section className="rounded-lg border border-border bg-card p-4">
				<h2 className="text-sm font-semibold text-primary">Information</h2>

				<dl className="mt-3 space-y-3">
					{details.map((detail, index) => (
						<div
							key={detail.label}
							className={
								index > 0 ? "border-t border-border/70 pt-3" : undefined
							}
						>
							<dt className="text-xs text-muted-foreground">{detail.label}</dt>
							<dd className="mt-0.5 break-words text-sm leading-relaxed text-foreground">
								{detail.value}
							</dd>
						</div>
					))}
				</dl>
			</section>
		</aside>
	);
}
