// CloudFront Function (cloudfront-js-2.0), viewer response of design.lifecorner.de
// (since 3.64): the demo's not-found page answers 404, so an unknown demo path
// is no soft 200 (demo-request.js maps it there).
function handler(event) {
  var response = event.response;
  if (event.request.uri === '/demo/not-found/index.html' && response.statusCode === 200) {
    response.statusCode = 404;
    response.statusDescription = 'Not Found';
  }
  return response;
}
