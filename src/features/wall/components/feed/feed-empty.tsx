type FeedEmptyProps = {
	title?: string;
	body?: string;
};

export function FeedEmpty({
	title = "No messages yet",
	body = "Share the first one above.",
}: FeedEmptyProps) {
	return (
		<div className="py-10 text-center">
			<p className="text-sm font-medium text-foreground">{title}</p>
			<p className="mt-1 text-sm text-muted-foreground">{body}</p>
		</div>
	);
}
