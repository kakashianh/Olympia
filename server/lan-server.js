import fs from 'node:fs'
import https from 'node:https'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { WebSocketServer, WebSocket } from 'ws'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const dist = path.join(root, 'dist')
const keyPath = path.join(root, 'certs', 'lan-key.pem')
const certPath = path.join(root, 'certs', 'lan-cert.pem')
const host = process.env.HOST || '0.0.0.0'
const port = Number(process.env.PORT || 4173)

if (!fs.existsSync(keyPath) || !fs.existsSync(certPath)) {
  console.error('Chưa có chứng chỉ HTTPS LAN. Hãy tạo certs/lan-key.pem và certs/lan-cert.pem theo hướng dẫn LAN-CAMERA.md')
  process.exit(1)
}
if (!fs.existsSync(dist)) {
  console.error('Chưa có thư mục dist. Hãy chạy npm run build trước.')
  process.exit(1)
}

const peersByRoom = new Map()
const peerIndex = new Map()

function send(ws, message) {
  if (ws.readyState === WebSocket.OPEN) ws.send(JSON.stringify(message))
}

function removePeer(ws) {
  const peer = peerIndex.get(ws)
  if (!peer) return
  const room = peersByRoom.get(peer.roomId)
  room?.delete(peer.peerId)
  if (room?.size === 0) peersByRoom.delete(peer.roomId)
  peerIndex.delete(ws)
  for (const other of room?.values() ?? []) send(other.ws, { type: 'peer-left', peerId: peer.peerId })
}

const server = https.createServer({
  key: fs.readFileSync(keyPath),
  cert: fs.readFileSync(certPath),
}, (req, res) => {
  const pathname = decodeURIComponent(new URL(req.url, 'https://localhost').pathname)
  const appPath = pathname.replace(/^\\/Olympia\\/?/, '/')
  const relative = appPath === '/' ? 'index.html' : appPath.replace(/^\\/+/, '')
  const requested = path.resolve(dist, relative)
  if (!requested.startsWith(dist + path.sep) && requested !== path.join(dist, 'index.html')) {
    res.writeHead(403).end('Forbidden')
    return
  }
  const file = fs.existsSync(requested) && fs.statSync(requested).isFile()
    ? requested
    : path.join(dist, 'index.html')
  const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.woff2': 'font/woff2' }
  res.writeHead(200, { 'Content-Type': types[path.extname(file)] || 'application/octet-stream' })
  fs.createReadStream(file).pipe(res)
})

const wss = new WebSocketServer({ server, path: '/signal' })
wss.on('connection', (ws) => {
  ws.on('message', (raw) => {
    let message
    try { message = JSON.parse(raw.toString()) } catch { return }
    const peer = peerIndex.get(ws)

    if (message.type === 'join') {
      const roomId = String(message.roomId || '').trim().slice(0, 80)
      const peerId = String(message.peerId || '').trim().slice(0, 80)
      if (!roomId || !peerId || peerIndex.has(ws)) return
      let room = peersByRoom.get(roomId)
      if (!room) peersByRoom.set(roomId, room = new Map())
      if (room.has(peerId) || room.size >= 5) {
        send(ws, { type: 'join-error', reason: room.has(peerId) ? 'peer-id-in-use' : 'room-full' })
        return
      }
      send(ws, { type: 'room-peers', peers: [...room.keys()] })
      room.set(peerId, { ws, peerId })
      peerIndex.set(ws, { roomId, peerId })
      for (const other of room.values()) {
        if (other.ws !== ws) send(other.ws, { type: 'peer-joined', peerId })
      }
      return
    }

    if (message.type === 'signal' && peer) {
      const target = peersByRoom.get(peer.roomId)?.get(String(message.to || ''))
      if (target) send(target.ws, { type: 'signal', from: peer.peerId, data: message.data })
    }
  })

  ws.on('close', () => removePeer(ws))
  ws.on('error', () => removePeer(ws))
})

server.listen(port, host, () => {
  console.log(`Olympia LAN đang chạy tại https://<IP-LAN>:${port}`)
  console.log(`Signaling WebSocket: wss://<IP-LAN>:${port}/signal`)
})
