"use client";

import { useCallback, useEffect, useState } from "react";
import {
	DEFAULT_PROFILE,
	PROFILE_STORAGE_KEY,
	parseStoredProfile,
	type WallProfile,
} from "../lib/profile";

export function useProfile() {
	const [profile, setProfile] = useState<WallProfile>(DEFAULT_PROFILE);

	useEffect(() => {
		setProfile(
			parseStoredProfile(window.localStorage.getItem(PROFILE_STORAGE_KEY)),
		);
	}, []);

	const saveProfile = useCallback((next: WallProfile) => {
		setProfile(next);
		try {
			window.localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(next));
		} catch {
			// Keep the edited profile for this session when storage is unavailable.
		}
	}, []);

	return { profile, saveProfile };
}
