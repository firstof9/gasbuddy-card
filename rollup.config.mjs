import swc from '@rollup/plugin-swc';
import resolve from '@rollup/plugin-node-resolve';
import terser from '@rollup/plugin-terser';

const dev = process.env.ROLLUP_WATCH === 'true';

export default {
  input: 'src/gasbuddy-card.ts',
  output: {
    file: 'gasbuddy-card.js',
    format: 'es',
    sourcemap: dev,
  },
  plugins: [
    {
      name: 'resolve-ts-from-js',
      resolveId(source, importer) {
        if (!importer || !source.startsWith('.') || !source.endsWith('.js')) return null;
        return this.resolve(source.slice(0, -3) + '.ts', importer, { skipSelf: true });
      },
    },
    resolve(),
    swc({
      swc: {
        jsc: {
          parser: {
            syntax: 'typescript',
            decorators: true,
          },
          transform: {
            legacyDecorator: true,
            decoratorMetadata: false,
            useDefineForClassFields: false,
          },
          target: 'es2022',
        },
      },
    }),
    !dev && terser({ format: { comments: false } }),
    {
      name: 'patch-lit-html',
      renderChunk(code) {
        return {
          code: code.replace(/\/-->\/g/g, '/--!?>/g'),
          map: null,
        };
      },
    },
  ].filter(Boolean),
};
