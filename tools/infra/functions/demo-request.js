// CloudFront Function (cloudfront-js-2.0), viewer request of design.lifecorner.de
// (since 3.64): a demo route with or without a trailing slash serves its
// prerendered `index.html`; every other extensionless path under /demo serves
// the demo's not-found page (demo-response.js sets 404). Files (a dot in the
// last segment) and everything outside /demo pass unchanged. `__ROUTES__` is
// replaced by the stack with the demo's prerendered routes ("/", "/projects", …).
// tools/agents/story-shots.mjs --demo runs this file too, so both map alike.
var ROUTES = __ROUTES__;
var NOT_FOUND = '/demo/not-found/index.html';

function handler(event) {
  var request = event.request;
  var uri = request.uri;
  if (uri !== '/demo' && uri.indexOf('/demo/') !== 0) return request;
  var path = uri.slice(5);
  var last = path.slice(path.lastIndexOf('/') + 1);
  if (last.indexOf('.') !== -1) return request;
  var route = path.replace(/\/+$/, '') || '/';
  request.uri = ROUTES.indexOf(route) !== -1 ? '/demo' + (route === '/' ? '' : route) + '/index.html' : NOT_FOUND;
  return request;
}
