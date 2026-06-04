"use strict";

/**
 * CloudFront origin-request (Lambda@Edge).
 * - Sends wiki traffic to help.smoothhiring.com origin (n1.smoothhrms.com)
 * - Normalizes /help/ -> /help (Frappe otherwise redirects to help.smoothhiring.com)
 * - Rewrites apex /help/{hrms|lms|ats}/... paths to wiki route prefixes
 */
exports.handler = (event, context, callback) => {
	const request = event.Records[0].cf.request;
	request.headers.host = [{ key: "host", value: "help.smoothhiring.com" }];

	let uri = request.uri || "/";
	if (uri === "/help/") {
		uri = "/help";
	}
	const rewrites = [
		[/^\/help\/hrms(\/.*)?$/, (m) => "/hrms" + (m[1] || "")],
		[/^\/help\/lms(\/.*)?$/, (m) => "/lms" + (m[1] || "")],
		[/^\/help\/ats(\/.*)?$/, (m) => "/help" + (m[1] || "")],
		[/^\/hrms(\/.*)?$/, (m) => "/hrms" + (m[1] || "")],
		[/^\/lms(\/.*)?$/, (m) => "/lms" + (m[1] || "")],
	];
	for (const [pattern, build] of rewrites) {
		const match = uri.match(pattern);
		if (match) {
			uri = build(match);
			break;
		}
	}
	request.uri = uri;
	callback(null, request);
};
