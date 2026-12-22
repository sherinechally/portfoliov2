import { get, list } from '@vercel/blob'

/**
 * The newest PDF in the private Vercel Blob store, as base64. The file name doesn't matter: upload a new PDF and it is the
 * one that gets sent. Credentials come from the store being connected to the Vercel project.
 */
export async function readResume() {
  const { blobs } = await list({ limit: 100 })
  const newest = blobs
    .filter((blob) => blob.pathname.toLowerCase().endsWith('.pdf'))
    .sort((a, b) => new Date(b.uploadedAt).getTime() - new Date(a.uploadedAt).getTime())[0]
  if (!newest) throw new Error('There is no PDF in the Blob store')
  const file = await get(newest.pathname, { access: 'private', useCache: false })
  if (!file || file.statusCode !== 200) throw new Error('The résumé PDF could not be read')
  return Buffer.from(await new Response(file.stream as ReadableStream).arrayBuffer()).toString('base64')
}
