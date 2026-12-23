import {transformSync} from '@babel/core';
import {fileURLToPath} from 'node:url';
import {defineConfig} from 'vitest/config';

const here = (path) => fileURLToPath(new URL(path, import.meta.url));

// The admin sources use Flow annotations and legacy decorators: strip them with Babel before Vite sees the code.
const babelSources = {
    name: 'vo-babel-sources',
    enforce: 'pre',
    transform(code, id) {
        if (!id.endsWith('.js') || id.includes('node_modules') || !id.startsWith(here('./'))) {
            return null;
        }
        const result = transformSync(code, {
            filename: id,
            babelrc: false,
            configFile: false,
            sourceMaps: true,
            presets: ['@babel/preset-react'],
            plugins: [
                ['@babel/plugin-proposal-decorators', {legacy: true}],
                '@babel/plugin-transform-flow-strip-types',
                '@babel/plugin-transform-class-properties',
            ],
        });

        return {code: result.code, map: result.map};
    },
};

export default defineConfig({
    plugins: [babelSources],
    resolve: {
        alias: {
            // The tests live outside this folder: resolve React from here, so they share the copy the components use.
            'sulu-admin-bundle/components/Snackbar': here('../../../tests/js/stubs/snackbar.js'),
            'sulu-admin-bundle/components/Hint': here('../../../tests/js/stubs/sulu-hint.js'),
            'sulu-admin-bundle/components/FolderList': here('../../../tests/js/stubs/sulu-folder-list.js'),
            'sulu-admin-bundle/components': here('../../../tests/js/stubs/sulu-components.js'),
            'sulu-admin-bundle/containers': here('../../../tests/js/stubs/sulu-components.js'),
            'sulu-admin-bundle/stores': here('../../../tests/js/stubs/sulu-stores.js'),
            mobx: here('./node_modules/mobx'),
            'mobx-react': here('./node_modules/mobx-react'),
            react: here('./node_modules/react'),
            'react-dom': here('./node_modules/react-dom'),
            'sulu-admin-bundle/services': here('../../../tests/js/stubs/sulu-services.js'),
            'sulu-admin-bundle/utils': here('../../../tests/js/stubs/sulu-utils.js'),
        },
    },
    server: {fs: {strict: false}},
    test: {
        environment: 'jsdom',
        include: [here('../../../tests/js/**/*.test.js')],
        root: here('./'),
    },
});
