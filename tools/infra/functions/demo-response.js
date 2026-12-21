// CloudFront Function (cloudfront-js-2.0), viewer response of design.lifecorner.de
// (since 3.64): the demo's own not-found route is a file, so S3 answers it with
// 200; as a page that says "not found" it answers 404.
function handler(event) {
  var response = event.response;
  if (/^\/demo\/not-found(\/(index\.html)?)?$/.test(event.request.uri) && response.statusCode === 200) {
    response.statusCode = 404;
    response.statusDescription = 'Not Found';
  }
  return response;
}
