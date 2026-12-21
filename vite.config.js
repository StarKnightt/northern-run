import {defineConfig} from 'vite'
export default defineConfig({base:'./',build:{chunkSizeWarningLimit:700},server:{host:'127.0.0.1',watch:{ignored:['**/checks/**','**/refs/**','**/.world-check/**','**/media/**','**/_old-snowboard/**']}}})
