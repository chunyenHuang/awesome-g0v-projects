import {writeLocalizedPages} from './seo.mjs';
import {routeLanguage,localized,unprefixed} from './src/localeRoutes.mjs';
import {writeListPages} from './listPages.mjs';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { readCsv } = require('../functions/process');
const { projectPath } = require('../functions/pages');
const aliases = require('../data/project-aliases.json');
const redirects = new Map(Object.entries(aliases).map(([from,to])=>[projectPath(from),projectPath(to)]));

const { publication } = require('../functions/publication');
export default {
  server: { watch: { ignored: ['**/public/projects/**', '**/public/people/**', '**/public/data/**'] } },
  plugins: [{
    name: 'list-pages',
    configureServer(server) {
      server.middlewares.use((req,res,next)=>{
        const pathname = req.url.split('?')[0];
        const target = redirects.get(unprefixed(pathname));
        if (target) {
          res.writeHead(302,{Location:localized(target,routeLanguage(pathname))+req.url.slice(pathname.length)});
          return res.end();
        }
        req.url = unprefixed(req.url);
        if (/^\/(?:projects|people)\/(?:index\.html|(?:topics|formats|sdgs)\/[^/?]+\/?)?(?:\?|$)/.test(req.url)) req.url = '/index.html';
        next();
      });
    },
    writeBundle(options) { writeListPages(options.dir); writeLocalizedPages(options.dir,redirects); },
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
      for (const [alias,name] of Object.entries(aliases)) paths[alias] = paths[name];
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
