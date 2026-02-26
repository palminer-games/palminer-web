import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  // 使用相对路径，可部署到任意目录
  base: './',
  plugins: [
    react(),
  ],
  // 确保这些文件类型被正确处理为静态资源
  assetsInclude: [
    '**/*.unityweb',
    '**/*.bundle',
    '**/*.data',
  ],
  server: {
    fs: {
      strict: false,
    },
  },
})
