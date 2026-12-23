const { existsSync } = require('node:fs');
const { dirname, join, relative, sep } = require('node:path');
const { migrate, REPORT } = require('./migrate.js');

/** The workspace around a folder: `ng update` also runs in a subfolder, while the tree always starts at the root. */
function workspaceRoot(folder) {
  for (let dir = folder; ; dir = dirname(dir)) {
    if (['angular.json', '.angular.json', 'nx.json'].some((file) => existsSync(join(dir, file)))) return dir;
    if (dir === dirname(dir)) return folder;
  }
}

/** `ng update @lifecorner/angular-ui-kit@4` and `nx migrate`. */
module.exports.default = function moveTo4() {
  return async (tree, context) => {
    const root = workspaceRoot(process.cwd());
    const { files, open, report } = await migrate({ root, log: (line) => context.logger.info(line) });
    for (const { path, text } of files) tree.overwrite(relative(root, path).split(sep).join('/'), text);
    if (!report) return;
    if (tree.exists(REPORT)) tree.overwrite(REPORT, report);
    else tree.create(REPORT, report);
    context.logger.warn(`${open} points need a decision from you: ${join(root, REPORT)}`);
  };
};
module.exports.workspaceRoot = workspaceRoot;
