const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseWsUrl = supabaseUrl ? supabaseUrl.replace(/^https:/, "wss:") : "";

const securityHeaders = [
	{ key: "X-Content-Type-Options", value: "nosniff" },
	{ key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
	{ key: "X-Frame-Options", value: "DENY" },
	{
		key: "Permissions-Policy",
		value: "camera=(), microphone=(), geolocation=()",
	},
];

if (process.env.NODE_ENV === "production" && supabaseUrl) {
	securityHeaders.push({
		key: "Content-Security-Policy",
		value: [
			"default-src 'self'",
			"script-src 'self' 'unsafe-inline'",
			"style-src 'self' 'unsafe-inline'",
			`img-src 'self' data: blob: ${supabaseUrl}`,
			"font-src 'self' data:",
			`media-src 'self' blob: ${supabaseUrl}`,
			`connect-src 'self' ${supabaseUrl} ${supabaseWsUrl}`,
			"object-src 'none'",
			"base-uri 'self'",
			"form-action 'self'",
			"frame-ancestors 'none'",
		].join("; "),
	});
}

const portalDomain = process.env.AMP_PORTAL_DOMAIN;
const allowedDevOrigins = portalDomain
	? ["127.0.0.1", `*.${portalDomain}`]
	: ["127.0.0.1"];

const nextConfig = {
	agentRules: false,
	allowedDevOrigins,
	devIndicators: false,
	experimental: {
		agentUpgrade: false,
	},
	async headers() {
		return [{ source: "/(.*)", headers: securityHeaders }];
	},
};

export default nextConfig;
