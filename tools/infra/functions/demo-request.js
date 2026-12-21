// CloudFront Function (cloudfront-js-2.0), viewer request of design.lifecorner.de
// (since 3.64): an extensionless path under /demo, with or without a trailing
// slash, asks for its prerendered `index.html`. Files (a dot in the last
// segment) and everything outside /demo pass unchanged. A page that doesn't
// exist is S3's 404, which the distribution answers with the demo's not-found
// page (new-host/docs-host.yaml, which holds a copy of this code).
// tools/agents/story-shots.mjs --demo runs this file too, so both map alike.
function handler(event) {
  var request = event.request;
  var uri = request.uri;
  if (uri !== '/demo' && uri.indexOf('/demo/') !== 0) return request;
  var path = uri.replace(/\/+$/, '');
  if (path.slice(path.lastIndexOf('/') + 1).indexOf('.') === -1) request.uri = path + '/index.html';
  return request;
}
