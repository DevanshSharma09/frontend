import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import fs from 'node:fs'
import path from 'node:path'

const portfolioCloneRoutes = () => {
  const servePortfolioRoute = (req, res, next) => {
    const pathname = (req.url || '').split('?')[0]

    if (pathname !== '/portfolio' && !pathname.startsWith('/portfolio/')) {
      next()
      return
    }

    const routePath = pathname === '/portfolio' ? '/portfolio/' : pathname
    const filePath = path.join(process.cwd(), 'public', routePath, 'index.html')

    if (!fs.existsSync(filePath)) {
      next()
      return
    }

    res.statusCode = 200
    res.setHeader('Content-Type', 'text/html; charset=utf-8')
    res.end(fs.readFileSync(filePath))
  }

  return {
    name: 'portfolio-clone-routes',
    configureServer(server) {
      server.middlewares.use(servePortfolioRoute)
    },
    configurePreviewServer(server) {
      server.middlewares.use(servePortfolioRoute)
    },
  }
}

export default defineConfig({
  plugins: [portfolioCloneRoutes(), tailwindcss(), react()],
  server: {
    headers: {
      'Cross-Origin-Embedder-Policy': 'require-corp',
      'Cross-Origin-Opener-Policy': 'same-origin',
      'Cross-Origin-Resource-Policy': 'cross-origin'
    },
    proxy: {
      '/cdn': {
        target: 'https://cdnjs.cloudflare.com',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/cdn/, '')
      },
      '/wikimedia': {
        target: 'https://upload.wikimedia.org',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/wikimedia/, '')
      },
    },
  }
})
