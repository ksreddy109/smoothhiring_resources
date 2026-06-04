// Viewer-request on apex CloudFront distribution (smoothhiring.com):
// Resources:
//   1) 301 resources.smoothhiring.com -> smoothhiring.com (same path)
//   2) 301 wrong-case /resources... -> lowercase
//   3) 301 /resources/... without trailing slash -> with trailing slash
// Help (Frappe wiki):
//   4) 301 help.smoothhiring.com/help... -> smoothhiring.com/help... (canonical on apex)
//   5) 301 apex /help/ -> /help (Frappe otherwise 301s to help.smoothhiring.com)
function handler(event) {
  var request = event.request;
  var host = request.headers.host && request.headers.host.value;
  var uri = request.uri;
  var qs = request.querystring;
  var q = buildQuery(qs);

  if (host === "resources.smoothhiring.com") {
    return redirect(canonicalResourcesUrl("smoothhiring.com", uri, q));
  }

  if (host === "help.smoothhiring.com" && isHelpPath(uri)) {
    return redirect(canonicalHelpUrl("smoothhiring.com", uri, q));
  }

  if (isApexHost(host) && uri === "/help/") {
    return redirect("https://" + host + "/help" + q);
  }

  if (isResourcesPath(uri) && uri !== uri.toLowerCase()) {
    return redirect(canonicalResourcesUrl(host, uri.toLowerCase(), q));
  }

  if (host && isResourcesPath(uri) && needsTrailingSlash(uri)) {
    return redirect(canonicalResourcesUrl(host, uri, q));
  }

  return request;
}

function isResourcesPath(uri) {
  return uri.length >= 10 && uri.substring(0, 10).toLowerCase() === "/resources";
}

function isHelpPath(uri) {
  return uri === "/help" || uri.indexOf("/help/") === 0 || uri.indexOf("/help?") === 0;
}

function isApexHost(host) {
  return host === "smoothhiring.com" || host === "www.smoothhiring.com";
}

function canonicalHelpUrl(host, uri, q) {
  return "https://" + host + uri + q;
}

function needsTrailingSlash(uri) {
  if (uri.endsWith("/")) return false;
  var last = uri.split("/").pop() || "";
  return !/\.\w+$/.test(last);
}

function canonicalResourcesUrl(host, uri, q) {
  var path = uri;
  if (isResourcesPath(path) && needsTrailingSlash(path)) {
    path = path + "/";
  }
  return "https://" + host + path + q;
}

function buildQuery(qs) {
  if (!qs || Object.keys(qs).length === 0) return "";
  var parts = [];
  for (var k in qs) {
    if (qs[k].multiValue) {
      for (var i = 0; i < qs[k].multiValue.length; i++) {
        parts.push(encodeURIComponent(k) + "=" + encodeURIComponent(qs[k].multiValue[i].value));
      }
    } else if (qs[k].value !== undefined) {
      parts.push(encodeURIComponent(k) + "=" + encodeURIComponent(qs[k].value));
    }
  }
  return parts.length ? "?" + parts.join("&") : "";
}

function redirect(location) {
  return {
    statusCode: 301,
    statusDescription: "Moved Permanently",
    headers: {
      location: { value: location },
    },
  };
}
