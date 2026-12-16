"use client";

import { useCallback, useEffect, useState } from "react";
import { useToast } from "@/shared/components/ui/toast";

export function useCopyLink() {
	const [copied, setCopied] = useState(false);
	const { toast } = useToast();

	useEffect(() => {
		if (!copied) return;
		const timeout = window.setTimeout(() => setCopied(false), 2000);
		return () => window.clearTimeout(timeout);
	}, [copied]);

	const copyLink = useCallback(
		async (url: string, successTitle = "Link copied") => {
			try {
				await navigator.clipboard.writeText(url);
				setCopied(true);
				toast({
					variant: "success",
					title: successTitle,
					description: "Copied to your clipboard.",
				});
			} catch (error) {
				console.error(error);
				toast({
					variant: "error",
					title: "Could not copy link",
					description: "Check clipboard permission and try again.",
				});
			}
		},
		[toast],
	);

	return { copied, copyLink };
}
