"use client";

import { useCallback, useEffect, useState } from "react";
import { useToast } from "@/shared/components/ui/toast";

const LOGGED_OUT_STORAGE_KEY = "my-wall/logged-out/v1";

export function useSession() {
	const [isLoggedOut, setIsLoggedOut] = useState(false);
	const { toast } = useToast();

	useEffect(() => {
		setIsLoggedOut(window.localStorage.getItem(LOGGED_OUT_STORAGE_KEY) === "1");
	}, []);

	const logout = useCallback(() => {
		try {
			window.localStorage.setItem(LOGGED_OUT_STORAGE_KEY, "1");
		} catch {
			// Still show the logged-out screen for this session.
		}
		setIsLoggedOut(true);
		toast({
			variant: "success",
			title: "Logged out",
			description: "You can log back in anytime.",
		});
	}, [toast]);

	const login = useCallback(() => {
		try {
			window.localStorage.removeItem(LOGGED_OUT_STORAGE_KEY);
		} catch {
			// Still return to the wall for this session.
		}
		setIsLoggedOut(false);
		toast({ variant: "success", title: "Logged back in" });
	}, [toast]);

	return { isLoggedOut, logout, login };
}
