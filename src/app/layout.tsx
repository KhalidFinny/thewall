import type { Metadata, Viewport } from "next";
import { Figtree } from "next/font/google";
import { ToastProvider } from "@/shared/components/ui/toast";
import "@/styles/globals.css";

const figtree = Figtree({
	subsets: ["latin"],
	variable: "--font-figtree",
	display: "swap",
});

export const metadata: Metadata = {
	title: "wall",
	description: "A small public wall for short messages.",
};

export const viewport: Viewport = {
	themeColor: "#1f56c7",
};

export default function RootLayout({
	children,
}: Readonly<{ children: React.ReactNode }>) {
	return (
		<html lang="en" className={figtree.variable}>
			<body className="antialiased">
				<ToastProvider>{children}</ToastProvider>
			</body>
		</html>
	);
}
