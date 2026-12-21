import {defineConfig} from 'vitest/config'
export default defineConfig({base:'./',test:{include:['spec/**/*.test.ts']},build:{chunkSizeWarningLimit:650}})
