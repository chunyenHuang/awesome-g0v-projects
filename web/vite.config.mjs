import {writeLocalizedPages} from './seo.mjs';
import {unprefixed} from './src/localeRoutes.mjs';
import {writeListPages} from './listPages.mjs';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { readCsv } = require('../functions/process');
const { projectPath } = require('../functions/pages');

const { publication } = require('../functions/publication');
export default {
  server: { watch: { ignored: ['**/public/projects/**', '**/public/people/**', '**/public/data/**'] } },
  plugins: [{
    name: 'list-pages',
    configureServer(server) {
      server.middlewares.use((req,res,next)=>{
        req.url = unprefixed(req.url);
        if (/^\/(?:projects|people)\/(?:index\.html|(?:topics|formats|sdgs)\/[^/?]+\/?)?(?:\?|$)/.test(req.url)) req.url = '/index.html';
        next();
      });
    },
    writeBundle(options) { writeListPages(options.dir); writeLocalizedPages(options.dir); },
  }, {
    // Static project pages load project.js directly, without Vite's injected HTML globals.
    name: 'publication',
    resolveId(id) {
      if (id === 'virtual:publication') return '\0virtual:publication';
    },
    load(id) {
      if (id !== '\0virtual:publication') return;
      const markup = publication(fileURLToPath(new URL('./public/',import.meta.url)));
      return 'export default ' + JSON.stringify(markup);
    },
  }, {
    name: 'project-paths',
    resolveId(id) {
      if (id === 'virtual:project-paths') return '\0project-paths';
    },
    load(id) {
      if (id !== '\0project-paths') return;
      const paths = Object.fromEntries(readCsv('projects').map(({name}) => [name, projectPath(name)]));
      return 'export default ' + JSON.stringify(paths);
    },
  }],
  build: {
    outDir: 'build',
    rollupOptions: {
      input: { index:'index.html', project:'project.js', header:'header.js' },
      output: { entryFileNames: chunk => ['project','header'].includes(chunk.name) ? '[name].js' : 'assets/[name]-[hash].js' },
    },
  },
};
