import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { readCsv } = require('../functions/process');
const { projectPath } = require('../functions/pages');

export default {
  server: { watch: { ignored: ['**/public/projects/**', '**/public/people/**', '**/public/data/**'] } },
  plugins: [{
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
      input: { index:'index.html', project:'project.js' },
      output: { entryFileNames: chunk => chunk.name === 'project' ? 'project.js' : 'assets/[name]-[hash].js' },
    },
  },
};
