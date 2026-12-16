import { WallHeader } from "@/features/wall/components/header/wall-header";

export default function Loading() {
	return (
		<div className="min-h-screen bg-background">
			<WallHeader />
			<main
				aria-busy="true"
				aria-label="Loading wall"
				className="mx-auto grid max-w-7xl gap-6 px-4 pb-12 pt-5 sm:px-6 sm:pt-6 lg:grid-cols-[280px_minmax(0,1fr)] lg:gap-12 xl:grid-cols-[240px_minmax(0,1fr)_280px] xl:gap-8"
			>
				<div className="hidden space-y-4 lg:block">
					<div className="aspect-square w-full animate-pulse rounded-xl border border-border bg-card" />
					<div className="h-64 animate-pulse rounded-lg border border-border bg-card" />
				</div>
				<div className="space-y-4">
					<div className="h-12 w-56 animate-pulse rounded-md border border-border bg-card" />
					<div className="h-10 w-64 animate-pulse rounded-md border border-border bg-card" />
					<div className="h-40 animate-pulse rounded-xl border border-border bg-card" />
					<div className="h-56 animate-pulse rounded-lg border border-border bg-card" />
				</div>
				<div className="hidden xl:block">
					<div className="h-72 animate-pulse rounded-lg border border-border bg-card" />
				</div>
			</main>
		</div>
	);
}
