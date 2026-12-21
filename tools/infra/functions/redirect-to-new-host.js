// CloudFront Function (cloudfront-js-2.0), viewer request of the old docs host
// design.life-cockpit.de (since 3.64): every page answers 301 with the same
// path and query on the new host. `/mcp` is its own cache behaviour without
// this function, so MCP clients keep working there (a 301 turns their POST
// into a GET). Browsers may keep the answer for 5 minutes only, so the pages
// come back when the redirect is taken back. `__TARGET__` is replaced by the
// stack.
var TARGET = __TARGET__;

function pair(key, value) {
  return value === '' ? key : key + '=' + value;
}

function handler(event) {
  var request = event.request;
  var query = [];
  var qs = request.querystring || {};
  for (var key in qs) {
    var entry = qs[key];
    if (entry.multiValue) {
      for (var i = 0; i < entry.multiValue.length; i++) query.push(pair(key, entry.multiValue[i].value));
    } else {
      query.push(pair(key, entry.value));
    }
  }
  return {
    statusCode: 301,
    statusDescription: 'Moved Permanently',
    headers: {
      location: { value: TARGET + request.uri + (query.length ? '?' + query.join('&') : '') },
      'cache-control': { value: 'max-age=300' },
    },
  };
}
