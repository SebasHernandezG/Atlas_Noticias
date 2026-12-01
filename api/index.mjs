import app from '../apps/api/src/index.js'

export default function handler(req, res) {
  const url = new URL(req.url ?? '/', 'http://localhost')
  const original = url.searchParams.get('original')
  if (original) {
    url.searchParams.delete('original')
    req.url = '/api/' + original.replace(/^\/+/, '') + url.search
  }
  app(req, res)
}
