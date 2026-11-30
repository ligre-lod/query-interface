import { defineConfig, rspack } from '@rsbuild/core';
import { pluginReact } from '@rsbuild/plugin-react';

export default defineConfig({
  plugins: [pluginReact()],
  server: {
    base: '/query-interface/',
  },
  tools: {
    rspack: {
      plugins: [
        // rete-graph imports these only when it runs in Node; in the browser it uses fetch and XMLHttpRequest.
        new rspack.NormalModuleReplacementPlugin(
          /^node:(worker_threads|crypto|fs\/promises)$/,
          require.resolve('./src/utils/node-stub.ts'),
        ),
      ],
    },
  },
  html: {
    title: 'LiGre Query Interface',
    favicon: './src/static/favicon.svg',
  },
});
