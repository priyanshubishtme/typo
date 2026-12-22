import {defineConfig} from 'vitest/config'
export default defineConfig(({mode})=>({
 plugins:mode==='songbook'?[]:[{
   name:'exclude-noncommercial-songbook',
   enforce:'pre',
   resolveId(source){if(source==='./songbook')return '\0empty-songbook'},
   load(id){if(id==='\0empty-songbook')return 'export const songbook=[]'}
 }],
 base:'./',test:{include:['spec/**/*.test.ts']},build:{chunkSizeWarningLimit:650}}))
