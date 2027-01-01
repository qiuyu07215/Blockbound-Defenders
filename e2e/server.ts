import { preview } from 'vite'
export default async function serveBuild() {
  const app = await preview({
    preview: { host: '127.0.0.1', port: 0, strictPort: true },
    logLevel: 'error',
  })
  const url = app.resolvedUrls?.local[0]
  if (!url) {
    await app.close()
    throw Error('No loopback preview URL')
  }
  process.env.BLOCKBOUND_E2E_URL = url
  return async () => {
    await app.close()
  }
}
