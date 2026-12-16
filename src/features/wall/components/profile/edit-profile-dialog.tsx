"use client";

import {
	type ChangeEvent,
	type FormEvent,
	useEffect,
	useRef,
	useState,
} from "react";
import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
import { useToast } from "@/shared/components/ui/toast";
import {
	initialsFromName,
	PROFILE_FIELD_MAX_LENGTH,
	type WallProfile,
} from "../../lib/profile";
import {
	PROFILE_PHOTO_ACCEPT,
	validateProfilePhoto,
} from "../../lib/profile-photo";
import { ImageIcon } from "../icons/wall-icons";
import { PhotoCrop } from "./photo-crop";

type EditProfileDialogProps = {
	open: boolean;
	profile: WallProfile;
	onClose: () => void;
	onSave: (profile: WallProfile) => Promise<void>;
};

export function EditProfileDialog({
	open,
	profile,
	onClose,
	onSave,
}: EditProfileDialogProps) {
	const dialogRef = useRef<HTMLDialogElement>(null);
	const photoInputRef = useRef<HTMLInputElement>(null);
	const [draft, setDraft] = useState<WallProfile>(profile);
	const [cropFile, setCropFile] = useState<File | null>(null);
	const [isSaving, setIsSaving] = useState(false);
	const { toast } = useToast();

	useEffect(() => {
		const dialog = dialogRef.current;
		if (!dialog) return;

		if (open) {
			setDraft(profile);
			setCropFile(null);
			setIsSaving(false);
			if (!dialog.open) dialog.showModal();
		} else if (dialog.open) {
			dialog.close();
		}
	}, [open, profile]);

	async function handleSubmit(event: FormEvent<HTMLFormElement>) {
		event.preventDefault();
		const name = draft.name.trim().slice(0, PROFILE_FIELD_MAX_LENGTH);
		if (!name || isSaving) return;

		setIsSaving(true);
		try {
			await onSave({
				name,
				about:
					draft.about.trim().slice(0, PROFILE_FIELD_MAX_LENGTH) ||
					profile.about,
				work:
					draft.work.trim().slice(0, PROFILE_FIELD_MAX_LENGTH) || profile.work,
				networks:
					draft.networks.trim().slice(0, PROFILE_FIELD_MAX_LENGTH) ||
					profile.networks,
				city:
					draft.city.trim().slice(0, PROFILE_FIELD_MAX_LENGTH) || profile.city,
				following: profile.following,
				followers: profile.followers,
				photo: draft.photo,
			});
			onClose();
		} catch (saveError) {
			console.error(saveError);
			toast({
				variant: "error",
				title: "Could not save profile",
				description:
					saveError instanceof Error && saveError.message
						? saveError.message
						: "Please try again.",
			});
		} finally {
			setIsSaving(false);
		}
	}

	function handlePhotoChange(event: ChangeEvent<HTMLInputElement>) {
		const file = event.target.files?.[0];
		if (!file) return;

		const invalid = validateProfilePhoto(file);
		if (invalid) {
			toast({
				variant: "warning",
				title: "Photo not added",
				description: invalid,
			});
			return;
		}

		setCropFile(file);
	}

	return (
		<dialog
			ref={dialogRef}
			onCancel={(event) => {
				event.preventDefault();
				onClose();
			}}
			onClick={(event) => {
				if (event.target === dialogRef.current) onClose();
			}}
			onKeyDown={(event) => {
				if (event.key === "Escape") {
					event.preventDefault();
					onClose();
				}
			}}
			className="m-auto w-[calc(100%-2rem)] max-w-md rounded-xl border border-border bg-card p-5 text-foreground shadow-xl backdrop:bg-wall-navy/40"
		>
			<form
				onSubmit={handleSubmit}
				className="max-h-[85dvh] space-y-3 overflow-y-auto pr-1"
			>
				<h2 className="text-lg font-semibold text-foreground">Edit profile</h2>

				{cropFile ? (
					<PhotoCrop
						file={cropFile}
						onCancel={() => setCropFile(null)}
						onApply={(photo) => {
							setDraft((current) => ({ ...current, photo }));
							setCropFile(null);
						}}
					/>
				) : (
					<div className="flex items-center gap-3">
						<span className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-border bg-secondary text-lg font-semibold text-primary">
							{draft.photo ? (
								/* biome-ignore lint/performance/noImgElement: profile photo is a local data URL */
								<img
									src={draft.photo}
									alt="Profile preview"
									className="h-full w-full object-cover"
								/>
							) : (
								initialsFromName(draft.name)
							)}
						</span>
						<div className="flex min-w-0 flex-1 flex-col gap-2">
							<div className="flex flex-wrap gap-2">
								<Button
									type="button"
									variant="outline"
									className="h-11 px-3"
									onClick={() => {
										if (!photoInputRef.current) return;
										photoInputRef.current.value = "";
										photoInputRef.current.click();
									}}
								>
									<ImageIcon className="h-4 w-4" />
									{draft.photo ? "Change photo" : "Upload photo"}
								</Button>
								{draft.photo ? (
									<Button
										type="button"
										variant="ghost"
										className="h-11 px-3"
										onClick={() =>
											setDraft((current) => ({ ...current, photo: null }))
										}
									>
										Remove
									</Button>
								) : null}
							</div>
							<input
								ref={photoInputRef}
								type="file"
								accept={PROFILE_PHOTO_ACCEPT}
								className="sr-only"
								aria-label="Choose a profile photo"
								onChange={handlePhotoChange}
							/>
						</div>
					</div>
				)}

				<div className="space-y-1">
					<label
						htmlFor="edit-profile-name"
						className="block text-xs text-muted-foreground"
					>
						Name
					</label>
					<Input
						id="edit-profile-name"
						className="h-11"
						value={draft.name}
						maxLength={PROFILE_FIELD_MAX_LENGTH}
						onChange={(event) =>
							setDraft({ ...draft, name: event.target.value })
						}
						autoFocus
						required
					/>
				</div>

				<div className="space-y-1">
					<label
						htmlFor="edit-profile-about"
						className="block text-xs text-muted-foreground"
					>
						About
					</label>
					<Input
						id="edit-profile-about"
						className="h-11"
						value={draft.about}
						maxLength={PROFILE_FIELD_MAX_LENGTH}
						onChange={(event) =>
							setDraft({ ...draft, about: event.target.value })
						}
					/>
				</div>

				<div className="space-y-1">
					<label
						htmlFor="edit-profile-work"
						className="block text-xs text-muted-foreground"
					>
						Work
					</label>
					<Input
						id="edit-profile-work"
						className="h-11"
						value={draft.work}
						maxLength={PROFILE_FIELD_MAX_LENGTH}
						onChange={(event) =>
							setDraft({ ...draft, work: event.target.value })
						}
					/>
				</div>

				<div className="space-y-1">
					<label
						htmlFor="edit-profile-networks"
						className="block text-xs text-muted-foreground"
					>
						Networks
					</label>
					<Input
						id="edit-profile-networks"
						className="h-11"
						value={draft.networks}
						maxLength={PROFILE_FIELD_MAX_LENGTH}
						onChange={(event) =>
							setDraft({ ...draft, networks: event.target.value })
						}
					/>
				</div>

				<div className="space-y-1">
					<label
						htmlFor="edit-profile-city"
						className="block text-xs text-muted-foreground"
					>
						Current City
					</label>
					<Input
						id="edit-profile-city"
						className="h-11"
						value={draft.city}
						maxLength={PROFILE_FIELD_MAX_LENGTH}
						onChange={(event) =>
							setDraft({ ...draft, city: event.target.value })
						}
					/>
				</div>

				<div className="flex gap-2 pt-1">
					<Button
						type="submit"
						className="h-11 flex-1"
						disabled={!draft.name.trim() || isSaving}
					>
						{isSaving ? "Saving..." : "Save"}
					</Button>
					<Button
						type="button"
						variant="outline"
						className="h-11 flex-1"
						onClick={onClose}
					>
						Cancel
					</Button>
				</div>
			</form>
		</dialog>
	);
}
