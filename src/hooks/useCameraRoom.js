import { useCallback, useEffect, useRef, useState } from 'react'

const SIGNAL_URL = import.meta.env.VITE_LAN_SIGNALING_URL || `${window.location.protocol === 'https:' ? 'wss:' : 'ws:'}//${window.location.host}/signal`

export default function useCameraRoom({ roomId, peerId }) {
  const [localStream, setLocalStream] = useState(null)
  const [micEnabled, setMicEnabled] = useState(true)
  const [cameraEnabled, setCameraEnabled] = useState(true)
  const [remoteStreams, setRemoteStreams] = useState({})
  const [status, setStatus] = useState('starting')
  const peers = useRef(new Map())
  const socket = useRef(null)
  const local = useRef(null)
  const pendingCandidates = useRef(new Map())

  const send = useCallback((message) => {
    if (socket.current?.readyState === WebSocket.OPEN) socket.current.send(JSON.stringify(message))
  }, [])

  const closePeer = useCallback((id) => {
    const pc = peers.current.get(id)
    if (pc) pc.close()
    peers.current.delete(id)
    pendingCandidates.current.delete(id)
    setRemoteStreams((current) => {
      const next = { ...current }
      delete next[id]
      return next
    })
  }, [])

  useEffect(() => {
    let alive = true
    let ws
    const connections = peers.current

    const connectPeer = (remoteId) => {
      if (!local.current || connections.has(remoteId) || remoteId === peerId) return
      const pc = new RTCPeerConnection({
        iceServers: [
          { urls: 'stun:stun.l.google.com:19302' },
          { urls: 'stun:stun1.l.google.com:19302' },
        ],
      })
      connections.set(remoteId, pc)
      local.current.getTracks().forEach((track) => pc.addTrack(track, local.current))
      pc.ontrack = (event) => {
        const stream = event.streams?.[0]
        if (stream) setRemoteStreams((current) => ({ ...current, [remoteId]: stream }))
      }
      pc.onicecandidate = (event) => {
        if (event.candidate) send({ type: 'signal', to: remoteId, data: { candidate: event.candidate } })
      }
      pc.onconnectionstatechange = () => {
        if (['failed', 'closed', 'disconnected'].includes(pc.connectionState)) {
          if (pc.connectionState !== 'disconnected') closePeer(remoteId)
        }
      }
      return pc
    }

    const startOffer = async (remoteId) => {
      const pc = connectPeer(remoteId)
      if (!pc) return
      try {
        const offer = await pc.createOffer()
        await pc.setLocalDescription(offer)
        send({ type: 'signal', to: remoteId, data: { description: pc.localDescription } })
      } catch (error) {
        console.error('[Olympia Camera] Create offer failed:', error)
      }
    }

    const handleSignal = async ({ from, data }) => {
      try {
        let pc = connections.get(from)
        if (data?.description?.type === 'offer') {
          if (!pc) pc = connectPeer(from)
          if (!pc) return
          await pc.setRemoteDescription(data.description)
          const answer = await pc.createAnswer()
          await pc.setLocalDescription(answer)
          send({ type: 'signal', to: from, data: { description: pc.localDescription } })
          const queued = pendingCandidates.current.get(from) || []
          for (const candidate of queued) await pc.addIceCandidate(candidate)
          pendingCandidates.current.delete(from)
        } else if (data?.description?.type === 'answer' && pc) {
          await pc.setRemoteDescription(data.description)
          const queued = pendingCandidates.current.get(from) || []
          for (const candidate of queued) await pc.addIceCandidate(candidate)
          pendingCandidates.current.delete(from)
        } else if (data?.candidate) {
          if (pc?.remoteDescription) await pc.addIceCandidate(data.candidate)
          else pendingCandidates.current.set(from, [...(pendingCandidates.current.get(from) || []), data.candidate])
        }
      } catch (error) {
        console.error('[Olympia Camera] Signaling error:', error)
      }
    }

    const boot = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          audio: {
            echoCancellation: true,
            noiseSuppression: true,
            autoGainControl: true,
          },
          video: { width: { ideal: 640 }, height: { ideal: 480 }, frameRate: { ideal: 20, max: 24 } },
        })
        if (!alive) {
          stream.getTracks().forEach((track) => track.stop())
          return
        }
        local.current = stream
        setLocalStream(stream)
        ws = new WebSocket(SIGNAL_URL)
        socket.current = ws
        ws.onopen = () => {
          setStatus('signaling')
          ws.send(JSON.stringify({ type: 'join', roomId, peerId }))
        }
        ws.onmessage = async (event) => {
          const message = JSON.parse(event.data)
          if (message.type === 'room-peers') {
            setStatus('connected')
            for (const id of message.peers) {
              if (peerId.localeCompare(id) < 0) await startOffer(id)
            }
          } else if (message.type === 'peer-joined') {
            if (peerId.localeCompare(message.peerId) < 0) await startOffer(message.peerId)
          } else if (message.type === 'signal') {
            await handleSignal(message)
          } else if (message.type === 'peer-left') {
            closePeer(message.peerId)
          } else if (message.type === 'join-error') {
            setStatus(message.reason === 'room-full' ? 'room-full' : 'error')
          }
        }
        ws.onclose = () => alive && setStatus('offline')
        ws.onerror = () => alive && setStatus('error')
      } catch (error) {
        console.error('[Olympia Camera] Camera startup failed:', error)
        if (alive) setStatus(error.name === 'NotAllowedError' ? 'permission-denied' : 'camera-error')
      }
    }

    boot()
    return () => {
      alive = false
      if (ws && ws.readyState < WebSocket.CLOSING) ws.close()
      if (socket.current === ws) socket.current = null
      for (const pc of connections.values()) pc.close()
      connections.clear()
      local.current?.getTracks().forEach((track) => track.stop())
      local.current = null
      setRemoteStreams({})
      setLocalStream(null)
    }
  }, [roomId, peerId, send, closePeer])

  const toggleMic = useCallback(() => {
    const nextEnabled = !micEnabled
    local.current?.getAudioTracks().forEach((track) => { track.enabled = nextEnabled })
    setMicEnabled(nextEnabled)
  }, [micEnabled])

  const toggleCamera = useCallback(async () => {
    if (cameraEnabled) {
      // Release the physical camera device, not merely mute its video track.
      const tracks = local.current?.getVideoTracks() || []
      for (const track of tracks) {
        const senderJobs = [...peers.current.values()].flatMap((pc) =>
          pc.getSenders()
            .filter((sender) => sender.track?.kind === 'video')
            .map((sender) => sender.replaceTrack(null))
        )
        await Promise.allSettled(senderJobs)
        local.current?.removeTrack(track)
        track.stop()
      }
      setLocalStream(local.current ? new MediaStream(local.current.getTracks()) : null)
      setCameraEnabled(false)
      return
    }

    try {
      const cameraStream = await navigator.mediaDevices.getUserMedia({
        video: { width: { ideal: 640 }, height: { ideal: 480 }, frameRate: { ideal: 20, max: 24 } },
        audio: false,
      })
      const newTrack = cameraStream.getVideoTracks()[0]
      if (!newTrack) return
      local.current?.addTrack(newTrack)
      const senderJobs = [...peers.current.values()].map(async (pc) => {
        const videoSender = pc.getSenders().find((sender) => sender.track?.kind === 'video' || sender.track === null)
        if (videoSender) await videoSender.replaceTrack(newTrack)
        else pc.addTrack(newTrack, local.current)
      })
      await Promise.allSettled(senderJobs)
      setLocalStream(local.current ? new MediaStream(local.current.getTracks()) : cameraStream)
      setCameraEnabled(true)
    } catch (error) {
      console.error('[Olympia Camera] Could not restart camera:', error)
    }
  }, [cameraEnabled])

  const getStream = useCallback((id) => id === peerId ? localStream : remoteStreams[id] || null, [peerId, localStream, remoteStreams])
  return { localStream, remoteStreams, getStream, status, micEnabled, toggleMic, cameraEnabled, toggleCamera }
}
