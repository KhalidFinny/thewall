"use client";

import { useState } from "react";
import { Button } from "@/shared/components/ui/button";
import { useToast } from "@/shared/components/ui/toast";
import { useCopyLink } from "@/shared/hooks/use-copy-link";
import { usePosts } from "../../hooks/use-posts";
import { useProfile } from "../../hooks/use-profile";
import { useSession } from "../../hooks/use-session";
import type { Post } from "../../lib/database.types";
import { renameWallProfilePosts } from "../../lib/posts";
import { WallComposer } from "../composer/wall-composer";
import { WallFeed } from "../feed/wall-feed";
import { WallHeader } from "../header/wall-header";
import { CheckIcon, EditIcon, ShareIcon } from "../icons/wall-icons";
import { EditProfileDialog } from "../profile/edit-profile-dialog";
import { FriendSuggestions } from "../profile/friend-suggestions";
import { MediaGallery } from "../profile/media-gallery";
import { ProfileCard } from "../profile/profile-card";
import { type ProfileTab, ProfileTabs } from "../profile/profile-tabs";

type WallScreenProps = {
	initialPosts: Post[];
	initialError: string | null;
};

export function WallScreen({ initialPosts, initialError }: WallScreenProps) {
	const { profile, saveProfile } = useProfile();
	const { isLoggedOut, logout, login } = useSession();
	const {
		posts,
		feedError,
		refresh,
		renameAuthor,
		share,
		interactions,
		likePost,
		repostPost,
		savePost,
	} = usePosts(initialPosts, initialError, profile.name);
	const [activeTab, setActiveTab] = useState<ProfileTab>("wall");
	const [isEditOpen, setIsEditOpen] = useState(false);
	const { copied: profileCopied, copyLink } = useCopyLink();
	const { toast } = useToast();

	if (isLoggedOut) {
		return (
			<div className="min-h-screen bg-background">
				<WallHeader />
				<main className="grid min-h-[60vh] place-items-center px-4">
					<section className="w-full max-w-sm rounded-lg border border-border bg-card p-6 text-center">
						<h1 className="text-lg font-semibold text-foreground">
							You are logged out
						</h1>
						<p className="mt-1 text-sm text-muted-foreground">
							Log back in to see the wall.
						</p>
						<Button type="button" className="mt-4 h-11 w-full" onClick={login}>
							Log in
						</Button>
					</section>
				</main>
			</div>
		);
	}

	const sortNewestPosts = (list: Post[]) =>
		[...list].sort(
			(a, b) =>
				new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
		);
	const likedPosts = sortNewestPosts(
		posts.filter((post) => interactions.liked.includes(post.id)),
	);
	const repostedPosts = sortNewestPosts(
		posts.filter((post) => interactions.reposted.includes(post.id)),
	);

	return (
		<div className="min-h-screen bg-background">
			<WallHeader
				profile={profile}
				onViewProfile={() => {
					setActiveTab("wall");
					window.scrollTo({ top: 0, behavior: "smooth" });
				}}
				onEditProfile={() => setIsEditOpen(true)}
				onCopyProfileLink={() => {
					const url = `${window.location.origin}${window.location.pathname}`;
					void copyLink(url, "Profile link copied");
				}}
				onLogout={logout}
			/>

			<main className="mx-auto grid max-w-7xl gap-6 px-4 pb-12 pt-5 sm:px-6 sm:pt-6 lg:grid-cols-[280px_minmax(0,1fr)] lg:gap-12 xl:grid-cols-[240px_minmax(0,1fr)_280px] xl:gap-8">
				<ProfileCard profile={profile} />

				<div className="min-w-0">
					<div>
						<div className="flex flex-wrap items-center gap-x-4 gap-y-3">
							<h1 className="break-words text-4xl font-bold leading-[1.05] tracking-tight text-wall-navy sm:text-5xl">
								{profile.name}
							</h1>
							<div className="flex items-center gap-2">
								<Button
									type="button"
									className="h-11 px-4"
									onClick={() => setIsEditOpen(true)}
								>
									<EditIcon className="h-4 w-4" />
									Edit profile
								</Button>
								<Button
									type="button"
									variant="outline"
									className="h-11 w-11 rounded-full p-0"
									aria-label={
										profileCopied ? "Profile link copied" : "Share profile link"
									}
									title={profileCopied ? "Link copied" : "Share profile link"}
									onClick={() => {
										const url = `${window.location.origin}${window.location.pathname}`;
										void copyLink(url);
									}}
								>
									{profileCopied ? (
										<CheckIcon className="h-4 w-4" />
									) : (
										<ShareIcon className="h-4 w-4" />
									)}
								</Button>
							</div>
						</div>

						<div className="mt-2 flex flex-wrap items-baseline gap-x-5 gap-y-1 text-sm text-muted-foreground">
							<span className="whitespace-nowrap">
								<span className="text-lg font-semibold text-foreground">
									{profile.following.toLocaleString("en-US")}
								</span>{" "}
								Following
							</span>
							<span className="whitespace-nowrap">
								<span className="text-lg font-semibold text-foreground">
									{profile.followers.toLocaleString("en-US")}
								</span>{" "}
								Followers
							</span>
						</div>
					</div>

					<ProfileTabs activeTab={activeTab} onChange={setActiveTab} />

					<div
						id="panel-wall"
						role="tabpanel"
						aria-labelledby="tab-wall"
						hidden={activeTab !== "wall"}
						className="mt-5"
					>
						<WallComposer
							onShare={(body, mediaFiles) =>
								share(profile.name, body, mediaFiles)
							}
						/>

						<WallFeed
							posts={posts}
							author={profile.name}
							authorPhoto={profile.photo}
							error={feedError}
							onRetry={refresh}
							likedIds={interactions.liked}
							repostedIds={interactions.reposted}
							savedIds={interactions.saved}
							onLike={likePost}
							onRepost={repostPost}
							onSave={savePost}
						/>
					</div>

					<div
						id="panel-images"
						role="tabpanel"
						aria-labelledby="tab-images"
						hidden={activeTab !== "images"}
					>
						<MediaGallery posts={posts} />
					</div>

					<div
						id="panel-liked"
						role="tabpanel"
						aria-labelledby="tab-liked"
						hidden={activeTab !== "liked"}
					>
						<WallFeed
							posts={likedPosts}
							author={profile.name}
							authorPhoto={profile.photo}
							error={null}
							onRetry={refresh}
							likedIds={interactions.liked}
							repostedIds={interactions.reposted}
							savedIds={interactions.saved}
							onLike={likePost}
							onRepost={repostPost}
							onSave={savePost}
							emptyTitle="No liked posts yet"
							emptyBody="Like a post and it will show up here."
						/>
					</div>

					<div
						id="panel-reposts"
						role="tabpanel"
						aria-labelledby="tab-reposts"
						hidden={activeTab !== "reposts"}
					>
						<WallFeed
							posts={repostedPosts}
							author={profile.name}
							authorPhoto={profile.photo}
							error={null}
							onRetry={refresh}
							likedIds={interactions.liked}
							repostedIds={interactions.reposted}
							savedIds={interactions.saved}
							onLike={likePost}
							onRepost={repostPost}
							onSave={savePost}
							emptyTitle="No reposted posts yet"
							emptyBody="Repost a post and it will show up here."
						/>
					</div>
				</div>

				<FriendSuggestions posts={posts} profileName={profile.name} />
			</main>

			<EditProfileDialog
				open={isEditOpen}
				profile={profile}
				onClose={() => setIsEditOpen(false)}
				onSave={async (next) => {
					const previousName = profile.name;
					if (previousName !== next.name) {
						await renameWallProfilePosts(previousName, next.name);
						renameAuthor(previousName, next.name);
					}
					await saveProfile(next);
					toast({
						variant: "success",
						title: "Profile updated",
						description:
							previousName !== next.name
								? "Your previous posts were updated too."
								: "Your changes are saved.",
					});
				}}
			/>
		</div>
	);
}
