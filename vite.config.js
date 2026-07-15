import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react-swc'
import wyw from '@wyw-in-js/vite'

export default defineConfig({
  plugins: [
    wyw({
      include: /src\/.*\.(jsx?|tsx?)$/,
    }),
    react(),
  ],
})
