import { defineConfig } from 'vite'

// GitHub Pages(https://masafykun.github.io/<repo>/)のサブパスで動くよう、相対パスでビルドする
export default defineConfig({
  base: './',
})
