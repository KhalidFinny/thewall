"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
	DEFAULT_PROFILE,
	fetchWallProfile,
	PROFILE_STORAGE_KEY,
	parseStoredProfile,
	saveWallProfile,
	type WallProfile,
} from "../lib/profile";

export function useProfile() {
	const [profile, setProfile] = useState<WallProfile>(DEFAULT_PROFILE);
	const profileRef = useRef<WallProfile>(DEFAULT_PROFILE);

	const applyProfile = useCallback((next: WallProfile) => {
		profileRef.current = next;
		setProfile(next);
	}, []);

	const persistLocal = useCallback((next: WallProfile) => {
		try {
			window.localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(next));
		} catch {
			// Keep the edited profile in Supabase even when local storage is unavailable.
		}
	}, []);

	useEffect(() => {
		let cancelled = false;
		let localProfile: WallProfile | null = null;

		try {
			const raw = window.localStorage.getItem(PROFILE_STORAGE_KEY);
			if (raw) {
				localProfile = parseStoredProfile(raw);
				applyProfile(localProfile);
			}
		} catch {
			// Fall through to the shared profile stored in Supabase.
		}

		fetchWallProfile()
			.then((remote) => {
				if (cancelled) return;
				if (remote) {
					applyProfile(remote);
					persistLocal(remote);
				} else if (localProfile) {
					void saveWallProfile(localProfile).catch((error) => {
						console.error(error);
					});
				}
			})
			.catch((error) => {
				console.error(error);
			});

		return () => {
			cancelled = true;
		};
	}, [applyProfile, persistLocal]);

	const saveProfile = useCallback(
		async (next: WallProfile) => {
			const previous = profileRef.current;
			applyProfile(next);
			persistLocal(next);

			try {
				await saveWallProfile(next);
			} catch (error) {
				applyProfile(previous);
				persistLocal(previous);
				throw error instanceof Error
					? error
					: new Error("Could not save profile.");
			}
		},
		[applyProfile, persistLocal],
	);

	return { profile, saveProfile };
}
