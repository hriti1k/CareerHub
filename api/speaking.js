// Retire the upload endpoint so an older client cannot send practice data upstream.
export default function handler(_req, res) {
  res.setHeader('Cache-Control', 'no-store')
  return res.status(410).json({ code: 'speaking_on_device' })
}
