import { WallScreen } from "@/features/wall/components/screen/wall-screen";
import type { Post } from "@/features/wall/lib/database.types";
import { fetchLatestPosts } from "@/features/wall/lib/posts";

export const dynamic = "force-dynamic";

export default async function HomePage() {
	let posts: Post[] = [];
	let feedError: string | null = null;
	let fatalError: string | null = null;

	try {
		posts = await fetchLatestPosts();
	} catch (error) {
		if (
			error instanceof Error &&
			error.message.startsWith("Missing Supabase")
		) {
			fatalError = error.message;
		} else {
			console.error(error);
			feedError = "Could not load the wall right now. Please try again.";
		}
	}

	if (fatalError) {
		return (
			<main className="grid min-h-screen place-items-center bg-background px-4">
				<div className="w-full max-w-md rounded-lg border border-border bg-card p-6">
					<h1 className="text-lg font-semibold text-foreground">
						Wall setup needed
					</h1>
					<p className="mt-2 text-sm text-muted-foreground">{fatalError}</p>
				</div>
			</main>
		);
	}

	return <WallScreen initialPosts={posts} initialError={feedError} />;
}
