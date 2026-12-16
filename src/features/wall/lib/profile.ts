import { getSupabase } from "./supabase";

export type WallProfile = {
	name: string;
	about: string;
	work: string;
	networks: string;
	city: string;
	following: number;
	followers: number;
	photo: string | null;
};

export const PROFILE_STORAGE_KEY = "my-wall/profile/v1";
export const PROFILE_FIELD_MAX_LENGTH = 60;

export const DEFAULT_PROFILE: WallProfile = {
	name: "Greg Wientjes",
	about: "Somewhere between code, coffee, and good company.",
	work: "Product Engineer",
	networks: "Stanford Alum",
	city: "Palo Alto, CA",
	following: 128,
	followers: 482,
	photo: null,
};

function isRecord(value: unknown): value is Record<string, unknown> {
	return typeof value === "object" && value !== null && !Array.isArray(value);
}

function readCount(value: unknown, fallback: number): number {
	const parsed = typeof value === "number" ? value : Number(value);
	if (!Number.isFinite(parsed)) return fallback;
	return Math.min(999_999, Math.max(0, Math.floor(parsed)));
}

export function parseStoredProfile(raw: string | null): WallProfile {
	if (!raw) return DEFAULT_PROFILE;

	try {
		const value: unknown = JSON.parse(raw);
		if (!isRecord(value)) return DEFAULT_PROFILE;

		const read = (key: keyof WallProfile): string => {
			const field = value[key];
			return typeof field === "string"
				? field.trim().slice(0, PROFILE_FIELD_MAX_LENGTH)
				: "";
		};

		const name = read("name");
		if (!name) return DEFAULT_PROFILE;

		const photo =
			typeof value.photo === "string" &&
			value.photo.startsWith("data:image/") &&
			value.photo.length <= 1_500_000
				? value.photo
				: null;

		return {
			name,
			about: read("about") || DEFAULT_PROFILE.about,
			work: read("work") || DEFAULT_PROFILE.work,
			networks: read("networks") || DEFAULT_PROFILE.networks,
			city: read("city") || DEFAULT_PROFILE.city,
			following: readCount(
				value.following ?? value.friends,
				DEFAULT_PROFILE.following,
			),
			followers: readCount(value.followers, DEFAULT_PROFILE.followers),
			photo,
		};
	} catch {
		return DEFAULT_PROFILE;
	}
}

export function initialsFromName(name: string): string {
	const parts = name.trim().split(/\s+/).filter(Boolean);
	if (parts.length === 0) return "W";
	if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
	return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export async function fetchWallProfile(): Promise<WallProfile | null> {
	const { data, error } = await getSupabase()
		.from("wall_profile")
		.select("name, about, work, networks, city, following, followers, photo")
		.eq("id", 1)
		.maybeSingle();

	if (error) throw new Error(error.message);
	if (!data) return null;

	return {
		name: data.name,
		about: data.about || DEFAULT_PROFILE.about,
		work: data.work || DEFAULT_PROFILE.work,
		networks: data.networks || DEFAULT_PROFILE.networks,
		city: data.city || DEFAULT_PROFILE.city,
		following: data.following,
		followers: data.followers,
		photo: data.photo,
	};
}

export async function saveWallProfile(profile: WallProfile) {
	const { error } = await getSupabase().rpc("save_wall_profile", {
		profile_name: profile.name,
		profile_about: profile.about,
		profile_work: profile.work,
		profile_networks: profile.networks,
		profile_city: profile.city,
		profile_following: profile.following,
		profile_followers: profile.followers,
		profile_photo: profile.photo,
	});
	if (error) throw new Error(error.message);
}
