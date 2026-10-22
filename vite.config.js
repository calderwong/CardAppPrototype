import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath } from 'node:url';
// Private-media passthrough is deliberately disabled pending owner-authenticated
// delivery. No implicit filesystem/media root or directory reads in this config.
export default defineConfig({
 base:'/CardAppPrototype/',plugins:[react()],
 resolve:{alias:{'@':fileURLToPath(new URL('./src',import.meta.url))}},
 server:{host:'127.0.0.1',proxy:{'/api':{target:'http://127.0.0.1:8888',changeOrigin:true,rewrite:path=>path.replace(/^\/api/,'')}}}
});
