import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { viteSingleFile } from 'vite-plugin-singlefile';

// `npm run build` gera a versão normal (pasta dist/).
// `npm run build:single` gera um único index.html autocontido (dist-single/),
// com jsPDF e html2canvas embutidos, que funciona offline e pode ser aberto direto no celular.
export default defineConfig(({ mode }) => ({
  plugins: mode === 'single' ? [react(), viteSingleFile()] : [react()],
  base: './',
  build: { outDir: mode === 'single' ? 'dist-single' : 'dist' },
}));
