import { useEffect, useRef, useState } from 'react'
import { supabase } from '../lib/supabase.js'
import { INITIAL_CANDIDATES, QUESTIONS, ROUND_THREE_QUESTIONS, TIMER, MC_NAME } from '../data/candidates.js'
import CandidateTile from './CandidateTile.jsx'
import MainStage from './MainStage.jsx'
import QuestionPanel from './QuestionPanel.jsx'
import McPanel from './McPanel.jsx'
import ControlPanel from './ControlPanel.jsx'
import ScoreQuestionBar from './ScoreQuestionBar.jsx'
import RoundTwoFrames from './RoundTwoFrames.jsx'
import AnswerFrame from './AnswerFrame.jsx'
import useCameraRoom from '../hooks/useCameraRoom.js'


const createInitialMatchSnapshot = () => ({
  version: 1,
  candidates: INITIAL_CANDIDATES.map(({ id, score }) => ({ id, score })),
  answeringId: null, isAnswerVisible: false, isScoreBarVisible: false,
  isRoundTwoQuestionVisible: false, isAnswerRevealVisible: false,
  questionIndex: 0, roundThreeQuestionIndex: 0, gameRound: 0, showWinner: false,
  countdownToken: 0, answerWindowUntil: 0, buzzedCandidateIds: [],
  isBellEnabled: false, revealedCells: [],
  clueStates: {
    1: { revealed: false, brown: false }, 2: { revealed: false, brown: false },
    3: { revealed: false, brown: false }, 4: { revealed: false, brown: false },
  },
  isRoundOneMusicOn: false, isRoundOneVideoOn: false,
})

// Keep database restore and realtime restart on the same state-application path.
function applyMatchSnapshot(saved, setters) {
  if (!saved || saved.version !== 1) return
  if (Array.isArray(saved.candidates)) {
    setters.setCandidates(INITIAL_CANDIDATES.map((candidate) => {
      const stored = saved.candidates.find((item) => item.id === candidate.id)
      return stored && Number.isFinite(Number(stored.score))
        ? { ...candidate, score: Number(stored.score) }
        : candidate
    }))
  }
  if (Number.isInteger(saved.gameRound)) setters.setGameRound(saved.gameRound)
  if (Number.isInteger(saved.questionIndex)) setters.setQuestionIndex(saved.questionIndex)
  if (Number.isInteger(saved.roundThreeQuestionIndex)) setters.setRoundThreeQuestionIndex(saved.roundThreeQuestionIndex)
  setters.setAnsweringId(saved.answeringId ?? null)
  setters.setIsAnswerVisible(Boolean(saved.isAnswerVisible))
  setters.setIsScoreBarVisible(Boolean(saved.isScoreBarVisible))
  setters.setIsRoundTwoQuestionVisible(Boolean(saved.isRoundTwoQuestionVisible))
  setters.setIsAnswerRevealVisible(Boolean(saved.isAnswerRevealVisible))
  setters.setShowWinner(Boolean(saved.showWinner))
  setters.setIsBellEnabled(Boolean(saved.isBellEnabled))
  setters.setBuzzedCandidateIds(Array.isArray(saved.buzzedCandidateIds) ? saved.buzzedCandidateIds : [])
  setters.setRevealedCells(Array.isArray(saved.revealedCells) ? saved.revealedCells : [])
  if (saved.clueStates && typeof saved.clueStates === 'object') setters.setClueStates(saved.clueStates)
  setters.setIsRoundOneVideoOn(Boolean(saved.isRoundOneVideoOn))
  setters.setIsRoundOneMusicOn(Boolean(saved.isRoundOneMusicOn))
  setters.setCountdownToken(Number(saved.countdownToken) || 0)
  setters.setAnswerWindowUntil(Number(saved.answerWindowUntil) > Date.now() ? Number(saved.answerWindowUntil) : 0)
}

export default function Board({ role, candidateId, onLogout }) {
  const isMc = role === 'mc'
  const [candidates, setCandidates] = useState(INITIAL_CANDIDATES)
  const [answeringId, setAnsweringId] = useState(null)
  const [isAnswerVisible, setIsAnswerVisible] = useState(false)
  const [roundTwoAnswers, setRoundTwoAnswers] = useState([])
  const [roundTwoAnswersLoading, setRoundTwoAnswersLoading] = useState(false)
  const [roundThreeAnswers, setRoundThreeAnswers] = useState([])
  const [roundThreeAnswersLoading, setRoundThreeAnswersLoading] = useState(false)
  const [isScoreBarVisible, setIsScoreBarVisible] = useState(false)
  const [isRoundTwoQuestionVisible, setIsRoundTwoQuestionVisible] = useState(false)
  const [isAnswerRevealVisible, setIsAnswerRevealVisible] = useState(false)
  const [questionIndex, setQuestionIndex] = useState(0)
  const [roundThreeQuestionIndex, setRoundThreeQuestionIndex] = useState(0)
  const [gameRound, setGameRound] = useState(0)
  const [showWinner, setShowWinner] = useState(false)
  const [countdownToken, setCountdownToken] = useState(0)
  const [answerWindowUntil, setAnswerWindowUntil] = useState(0)
  const [buzzedCandidateIds, setBuzzedCandidateIds] = useState([])
  const [isBellEnabled, setIsBellEnabled] = useState(false)
  const [revealedCells, setRevealedCells] = useState([])
  const [clueStates, setClueStates] = useState({
    1: { revealed: false, brown: false },
    2: { revealed: false, brown: false },
    3: { revealed: false, brown: false },
    4: { revealed: false, brown: false },
  })
  const [realtimeStatus, setRealtimeStatus] = useState('CONNECTING')
  const [snapshotReady, setSnapshotReady] = useState(false)
  const snapshotRevisionRef = useRef(0)
  // Refs coordinate queued snapshot writes, reconnect recovery, event deduplication, and one-click restart.
  const snapshotWriteQueueRef = useRef(Promise.resolve())
  const snapshotDebounceRef = useRef(null)
  const matchIdRef = useRef(null)
  const audioEventIdsRef = useRef(new Set())
  const [isRestarting, setIsRestarting] = useState(false)
  const [audioOutputEnabled, setAudioOutputEnabled] = useState(false)
  const audioOutputEnabledRef = useRef(false)
  const [isRoundOneMusicOn, setIsRoundOneMusicOn] = useState(false)
  const [isRoundOneVideoOn, setIsRoundOneVideoOn] = useState(false)
  const audioElementsRef = useRef(new Map())
  const musicAudioRefs = useRef({})
  const channelRef = useRef(null)
  const roomCode = new URLSearchParams(window.location.search).get('room') || 'olympia-live'
  const peerId = isMc ? 'mc' : `candidate-${candidateId}`
  const { getStream: getCameraStream, remoteStreams, status: cameraStatus, micEnabled, toggleMic, cameraEnabled, toggleCamera } = useCameraRoom({ roomId: roomCode, peerId })

  // Build snapshots from the latest rendered state; overrides let urgent controls persist their new value before React rerenders.
  const buildMatchSnapshot = (overrides = {}) => ({
    version: 1,
    candidates: candidates.map(({ id, score }) => ({ id, score })),
    answeringId,
    isAnswerVisible,
    isScoreBarVisible,
    isRoundTwoQuestionVisible,
    isAnswerRevealVisible,
    questionIndex,
    roundThreeQuestionIndex,
    gameRound,
    showWinner,
    countdownToken,
    answerWindowUntil,
    buzzedCandidateIds,
    isBellEnabled,
    revealedCells,
    clueStates,
    isRoundOneMusicOn,
    isRoundOneVideoOn,
    ...overrides,
  })

  // Serialize every snapshot write so an urgent music-state flush cannot be overwritten by an older queued revision.
  const enqueueSnapshotWrite = (snapshot) => {
    const write = snapshotWriteQueueRef.current.then(async () => {
      const nextRevision = snapshotRevisionRef.current + 1
      const { data, error } = await supabase.rpc('save_olympia_snapshot', {
        p_room_code: roomCode,
        p_state: snapshot,
        p_revision: nextRevision,
      })
      if (error) throw error
      snapshotRevisionRef.current = Math.max(snapshotRevisionRef.current, Number(data) || nextRevision)
      return true
    })
    snapshotWriteQueueRef.current = write.catch((error) => {
      console.error('[Olympia Snapshot] Không thể lưu trạng thái:', error)
      return false
    })
    return snapshotWriteQueueRef.current
  }

  // Flush a user-requested music change immediately instead of waiting for the general 300 ms debounce.
  const flushMatchSnapshot = (snapshot) => {
    if (snapshotDebounceRef.current) {
      window.clearTimeout(snapshotDebounceRef.current)
      snapshotDebounceRef.current = null
    }
    return enqueueSnapshotWrite(snapshot)
  }

  const playAudio = (key, loop = false) => {
    // Contestant audio stays muted until a user gesture unlocks playback in this tab.
    if (!isMc && !audioOutputEnabledRef.current) return
    const audio = musicAudioRefs.current[key]
    if (!audio) return
    audio.pause()
    audio.currentTime = 0
    audio.loop = loop
    const playback = audio.play()
    if (playback && typeof playback.catch === 'function') {
      playback.catch((error) => console.warn('[Olympia] Không thể phát âm thanh:', error))
    }
  }

  // Resume persistent tracks without resetting their playback position after a reload or autoplay block.
  const resumeAudio = (key, loop = false) => {
    const audio = musicAudioRefs.current[key]
    if (!audio) return
    audio.loop = loop
    if (!audio.paused) return
    const playback = audio.play()
    if (playback && typeof playback.catch === 'function') {
      playback.catch((error) => console.warn('[Olympia] Trình duyệt chưa cho phép tự phát âm thanh:', error))
    }
  }

  const stopAudio = (key) => {
    const audio = musicAudioRefs.current[key]
    if (!audio) return
    audio.pause()
    audio.currentTime = 0
  }

  const playCountdownSound = (round) => {
    if (round === 4) playAudio('roundFourCountdown')
    if (round === 3) playAudio('roundThreeCountdown')
    if (round === 2) playAudio('roundTwoCountdown')
  }

  useEffect(() => {
    for (const [id, element] of audioElementsRef.current) {
      const stream = remoteStreams[id]
      if (element.srcObject !== (stream || null)) element.srcObject = stream || null
      if (audioOutputEnabled && stream) element.play().catch(() => {})
    }
  }, [remoteStreams, audioOutputEnabled])

  useEffect(() => {
    if (gameRound !== 2 || !isAnswerVisible || !QUESTIONS[questionIndex]?.id) {
      setRoundTwoAnswers([])
      setRoundTwoAnswersLoading(false)
      return
    }

    let cancelled = false
    const loadAnswers = async () => {
      setRoundTwoAnswersLoading(true)
      const { data, error } = await supabase
        .from('round_two_answers')
        .select('candidate_id, answer_text')
        .eq('round_number', 2)
        .eq('question_key', QUESTIONS[questionIndex].id)

      if (cancelled) return
      if (error) {
        console.error('[Olympia] Không thể tải câu trả lời vòng 2:', error)
        setRoundTwoAnswers([])
      } else {
        setRoundTwoAnswers(data || [])
      }
      setRoundTwoAnswersLoading(false)
    }

    loadAnswers()
    return () => { cancelled = true }
  }, [gameRound, isAnswerVisible, ROUND_THREE_QUESTIONS[roundThreeQuestionIndex]?.id])

  useEffect(() => {
    if (gameRound !== 3 || !isAnswerVisible || !ROUND_THREE_QUESTIONS[roundThreeQuestionIndex]?.id) {
      setRoundThreeAnswers([])
      setRoundThreeAnswersLoading(false)
      return
    }

    let cancelled = false
    const loadAnswers = async () => {
      setRoundThreeAnswersLoading(true)
      const { data, error } = await supabase
        .from('round_three_answers')
        .select('candidate_id, answer_text')
        .eq('round_number', 3)
        .eq('question_key', ROUND_THREE_QUESTIONS[roundThreeQuestionIndex].id)

      if (cancelled) return
      if (error) {
        console.error('[Olympia] Không thể tải câu trả lời vòng 3:', error)
        setRoundThreeAnswers([])
      } else {
        setRoundThreeAnswers(data || [])
      }
      setRoundThreeAnswersLoading(false)
    }

    loadAnswers()
    return () => { cancelled = true }
  }, [gameRound, isAnswerVisible, ROUND_THREE_QUESTIONS[roundThreeQuestionIndex]?.id])

  useEffect(() => {
    // Wait for the database snapshot before accepting live events, avoiding stale restore races.
    if (!snapshotReady) return undefined

    let channelActive = true
    const channel = supabase
      .channel(`olympia:${roomCode}`, {
        config: { broadcast: { ack: true, self: false } },
      })
      .on('broadcast', { event: 'question_changed' }, ({ payload }) => {
        const nextIndex = Number(payload?.questionIndex)
        if (!Number.isInteger(nextIndex) || nextIndex < 0 || nextIndex >= QUESTIONS.length) return
        setQuestionIndex(nextIndex)
        setIsAnswerRevealVisible(false)
        setAnsweringId(null)
        setAnswerWindowUntil(0)
        setBuzzedCandidateIds([])
      })
      .on('broadcast', { event: 'bell_permission_changed' }, ({ payload }) => {
        if (typeof payload?.enabled === 'boolean') setIsBellEnabled(payload.enabled)
      })
      .on('broadcast', { event: 'candidate_buzzed' }, ({ payload }) => {
        const id = Number(payload?.candidateId)
        if (!INITIAL_CANDIDATES.some((candidate) => candidate.id === id)) return
        setBuzzedCandidateIds((current) => current.includes(id) ? current : [...current, id])
      })
      .on('broadcast', { event: 'round_three_question_changed' }, ({ payload }) => {
        const nextIndex = Number(payload?.questionIndex)
        if (!Number.isInteger(nextIndex) || nextIndex < 0 || nextIndex >= ROUND_THREE_QUESTIONS.length) return
        setRoundThreeQuestionIndex(nextIndex)
        setAnsweringId(null)
        setAnswerWindowUntil(0)
      })
      .on('broadcast', { event: 'answer_reveal_changed' }, ({ payload }) => {
        setIsAnswerRevealVisible(Boolean(payload?.visible))
      })
      .on('broadcast', { event: 'round_two_question_visibility_changed' }, ({ payload }) => {
        setIsRoundTwoQuestionVisible(Boolean(payload?.visible))
      })
      .on('broadcast', { event: 'visibility_changed' }, ({ payload }) => {
        if (typeof payload?.visible === 'boolean') setIsScoreBarVisible(payload.visible)
      })
      .on('broadcast', { event: 'round_changed' }, ({ payload }) => {
        const nextRound = Number(payload?.round)
        if (!Number.isInteger(nextRound) || nextRound < 0 || nextRound > 4) return
        setGameRound(nextRound)
        setIsBellEnabled(false)
        setBuzzedCandidateIds([])
        setAnswerWindowUntil(0)
        setIsScoreBarVisible(false)
        setIsRoundTwoQuestionVisible(false)
        setShowWinner(Boolean(payload?.showWinner))
        if (nextRound !== 0) setIsRoundOneVideoOn(false)
        setAnsweringId(null)
        if (nextRound === 4 && payload?.showWinner) {
          const eventId = String(payload?.eventId || `winner:${nextRound}`)
          if (!audioEventIdsRef.current.has(eventId)) {
            audioEventIdsRef.current.add(eventId)
            playAudio('award', true)
          }
        } else stopAudio('award')
        if (nextRound !== 1) {
          setIsRoundOneMusicOn(false)
          stopAudio('roundOneMusic')
        }
      })
      .on('broadcast', { event: 'countdown_started' }, ({ payload }) => {
        const token = Number(payload?.token)
        if (Number.isFinite(token)) {
          setCountdownToken(token)
          const round = Number(payload?.round)
          const duration = round === 2 ? 15000 : round === 3 ? 30000 : 0
          setAnswerWindowUntil(duration ? token + duration : 0)
          // A unique countdown token prevents the same one-shot sound from playing twice.
          const eventId = String(payload?.eventId || token)
          if (!audioEventIdsRef.current.has(eventId)) {
            audioEventIdsRef.current.add(eventId)
            if (audioEventIdsRef.current.size > 100) audioEventIdsRef.current.delete(audioEventIdsRef.current.values().next().value)
            playCountdownSound(round)
          }
        }
      })
      .on('broadcast', { event: 'countdown_reset' }, () => {
        setCountdownToken(0)
        setAnswerWindowUntil(0)
      })
      .on('broadcast', { event: 'round_video_changed' }, ({ payload }) => {
        setIsRoundOneVideoOn(Boolean(payload?.visible))
      })
      .on('broadcast', { event: 'welcome_video_changed' }, ({ payload }) => {
        setIsRoundOneVideoOn(Boolean(payload?.visible))
      })
      .on('broadcast', { event: 'round_one_music_changed' }, ({ payload }) => {
        const enabled = Boolean(payload?.enabled)
        setIsRoundOneMusicOn(enabled)
        if (enabled) playAudio('roundOneMusic', true)
        else stopAudio('roundOneMusic')
      })
      .on('broadcast', { event: 'answering_changed' }, ({ payload }) => {
        const id = payload?.candidateId
        setAnsweringId(id === null ? null : (INITIAL_CANDIDATES.some((candidate) => candidate.id === id) ? id : null))
      })
      .on('broadcast', { event: 'answer_visibility_changed' }, ({ payload }) => {
        setIsAnswerVisible(Boolean(payload?.visible))
      })
      .on('broadcast', { event: 'round_two_state' }, ({ payload }) => {
        if (payload?.action === 'reveal_cell') {
          setRevealedCells((cells) => cells.includes(payload.number) ? cells : [...cells, payload.number])
        }
        if (payload?.action === 'reveal_clue') {
          setClueStates((states) => ({
            ...states,
            [payload.rowId]: { ...states[payload.rowId], revealed: true },
          }))
        }
        if (payload?.action === 'brown_clue') {
          setClueStates((states) => ({
            ...states,
            [payload.rowId]: { ...states[payload.rowId], brown: true },
          }))
        }
      })
      .on('broadcast', { event: 'scores_changed' }, ({ payload }) => {
        if (!Array.isArray(payload?.candidates)) return
        setCandidates((current) => current.map((candidate) => {
          const updated = payload.candidates.find((item) => item.id === candidate.id)
          return updated && Number.isFinite(Number(updated.score))
            ? { ...candidate, score: Number(updated.score) }
            : candidate
        }))
      })
      .on('broadcast', { event: 'match_restarted' }, async ({ payload }) => {
        const revision = Number(payload?.revision)
        const eventId = String(payload?.eventId || '')
        // Verify the restart against the durable row so contestants cannot trust a forged broadcast.
        if (!eventId || audioEventIdsRef.current.has(eventId) || !Number.isFinite(revision) || revision <= snapshotRevisionRef.current || !matchIdRef.current) return
        const { data, error } = await supabase.from('match_states')
          .select('state, revision').eq('match_id', matchIdRef.current).single()
        if (!channelActive || error || !data || Number(data.revision) < revision || Number(data.revision) <= snapshotRevisionRef.current) return
        audioEventIdsRef.current.add(eventId)
        applyMatchSnapshot(data.state, {
          setCandidates, setAnsweringId, setIsAnswerVisible, setIsScoreBarVisible,
          setIsRoundTwoQuestionVisible, setIsAnswerRevealVisible, setQuestionIndex,
          setRoundThreeQuestionIndex, setGameRound, setShowWinner, setCountdownToken,
          setAnswerWindowUntil, setBuzzedCandidateIds, setIsBellEnabled, setRevealedCells,
          setClueStates, setIsRoundOneMusicOn, setIsRoundOneVideoOn,
        })
        snapshotRevisionRef.current = Number(data.revision)
        setRoundTwoAnswers([])
        setRoundThreeAnswers([])
        setRoundTwoAnswersLoading(false)
        setRoundThreeAnswersLoading(false)
        ;['award', 'roundFourCountdown', 'roundThreeCountdown', 'roundTwoCountdown', 'roundOneMusic'].forEach(stopAudio)
      })

    channelRef.current = channel
    channel.subscribe((status, error) => {
      setRealtimeStatus(status)
      if (error) console.error('[Olympia Realtime] Subscribe error:', error)
      // Recover a restart broadcast missed while a contestant was offline or reconnecting.
      if (status === 'SUBSCRIBED' && !isMc && matchIdRef.current) {
        supabase.from('match_states').select('state, revision').eq('match_id', matchIdRef.current).single()
          .then(({ data, error: snapshotError }) => {
            if (!channelActive || snapshotError || !data || Number(data.revision) <= snapshotRevisionRef.current) return
            applyMatchSnapshot(data.state, {
              setCandidates, setAnsweringId, setIsAnswerVisible, setIsScoreBarVisible,
              setIsRoundTwoQuestionVisible, setIsAnswerRevealVisible, setQuestionIndex,
              setRoundThreeQuestionIndex, setGameRound, setShowWinner, setCountdownToken,
              setAnswerWindowUntil, setBuzzedCandidateIds, setIsBellEnabled, setRevealedCells,
              setClueStates, setIsRoundOneMusicOn, setIsRoundOneVideoOn,
            })
            snapshotRevisionRef.current = Number(data.revision)
          })
      }
    })

    return () => {
      channelActive = false
      channelRef.current = null
      supabase.removeChannel(channel)
    }
  }, [roomCode, snapshotReady])

  useEffect(() => {
    let cancelled = false
    const restoreSnapshot = async () => {
      try {
        const { data: match, error: matchError } = await supabase
          .from('matches')
          .select('id')
          .eq('room_code', roomCode)
          .single()
        if (matchError) throw matchError

        const { data: row, error: stateError } = await supabase
          .from('match_states')
          .select('state, revision')
          .eq('match_id', match.id)
          .single()
        if (stateError) throw stateError
        if (cancelled) return

        matchIdRef.current = match.id
        const saved = row?.state
        snapshotRevisionRef.current = Number(row?.revision) || 0
        if (saved?.version === 1) {
          // Restore the last MC snapshot before rendering live controls after a reload.
          applyMatchSnapshot(saved, {
            setCandidates, setAnsweringId, setIsAnswerVisible, setIsScoreBarVisible,
            setIsRoundTwoQuestionVisible, setIsAnswerRevealVisible, setQuestionIndex,
            setRoundThreeQuestionIndex, setGameRound, setShowWinner, setCountdownToken,
            setAnswerWindowUntil, setBuzzedCandidateIds, setIsBellEnabled, setRevealedCells,
            setClueStates, setIsRoundOneMusicOn, setIsRoundOneVideoOn,
          })
        }
      } catch (error) {
        console.error('[Olympia Snapshot] Không thể khôi phục trạng thái:', error)
      } finally {
        if (!cancelled) setSnapshotReady(true)
      }
    }

    restoreSnapshot()
    return () => { cancelled = true }
  }, [roomCode])

  useEffect(() => {
    if (!isMc || !snapshotReady) return undefined
    const snapshot = buildMatchSnapshot()

    // Debounce ordinary MC state changes; music toggles use an immediate flush to survive a fast reload.
    snapshotDebounceRef.current = window.setTimeout(() => {
      snapshotDebounceRef.current = null
      enqueueSnapshotWrite(snapshot)
    }, 300)

    return () => {
      if (snapshotDebounceRef.current) window.clearTimeout(snapshotDebounceRef.current)
    }
  }, [
    isMc, snapshotReady, roomCode, candidates, answeringId, isAnswerVisible,
    isScoreBarVisible, isRoundTwoQuestionVisible, isAnswerRevealVisible,
    questionIndex, roundThreeQuestionIndex, gameRound, showWinner,
    countdownToken, answerWindowUntil, buzzedCandidateIds, isBellEnabled,
    revealedCells, clueStates, isRoundOneMusicOn, isRoundOneVideoOn,
  ])

  useEffect(() => {
    // Once the durable snapshot is restored, attempt to resume only the persistent round-one track for the MC.
    // A rejected autoplay request leaves the saved music intent enabled; the MC can unlock playback with the speaker button.
    if (!isMc || !snapshotReady || gameRound !== 1 || !isRoundOneMusicOn) return
    resumeAudio('roundOneMusic', true)
  }, [isMc, snapshotReady, gameRound, isRoundOneMusicOn])

  useEffect(() => {
    if (!answerWindowUntil) return undefined
    const remaining = answerWindowUntil - Date.now()
    if (remaining <= 0) {
      setAnswerWindowUntil(0)
      return undefined
    }
    const timeout = window.setTimeout(() => setAnswerWindowUntil(0), remaining)
    return () => window.clearTimeout(timeout)
  }, [answerWindowUntil])

  const broadcast = async (event, payload) => {
    if (!isMc || !channelRef.current) return
    try {
      const result = await channelRef.current.send({ type: 'broadcast', event, payload })
      if (result !== 'ok') {
        console.error(`[Olympia Realtime] ${event} failed:`, result)
        setRealtimeStatus('CHANNEL_ERROR')
      }
    } catch (error) {
      console.error(`[Olympia Realtime] ${event} exception:`, error)
      setRealtimeStatus('CHANNEL_ERROR')
    }
  }

  const publishQuestionChange = async (index) => {
    if (!isMc || !channelRef.current) return

    try {
      // Supabase sends over WebSocket when subscribed, and falls back to HTTP
      // while the channel is still joining.
      const result = await channelRef.current.send({
        type: 'broadcast',
        event: 'question_changed',
        payload: { questionIndex: index },
      })

      if (result !== 'ok') {
        console.error('[Olympia Realtime] Broadcast failed:', result)
        setRealtimeStatus('CHANNEL_ERROR')
      }
    } catch (error) {
      console.error('[Olympia Realtime] Broadcast exception:', error)
      setRealtimeStatus('CHANNEL_ERROR')
    }
  }
  const currentQuestion = QUESTIONS[questionIndex]
  const currentRoundThreeQuestion = ROUND_THREE_QUESTIONS[roundThreeQuestionIndex]
  const ROUND_NAMES = ['Khởi động', 'Vượt chướng ngại vật', 'Tăng tốc', 'Về đích']

  const answering = candidates.find((item) => item.id === answeringId) || null
  const winner = candidates.reduce((best, item) => (!best || item.score > best.score ? item : best), null)

  const toggleAnswerFrame = () => {
    if (!isMc) return
    const visible = !isAnswerVisible
    setIsAnswerVisible(visible)
    if (!visible) {
      setCountdownToken(0)
      broadcast('countdown_reset', {})
    }
    broadcast('answer_visibility_changed', { visible })
  }

  const selectCandidate = (id) => {
    if (!isMc) return
    setAnsweringId(id)
    broadcast('answering_changed', { candidateId: id })
  }

  const toggleBellPermission = () => {
    if (!isMc || ![1, 4].includes(gameRound)) return
    const enabled = !isBellEnabled
    setIsBellEnabled(enabled)
    broadcast('bell_permission_changed', { enabled })
  }

  const buzzIn = async () => {
    if (isMc || ![1, 2, 4].includes(gameRound) || ([1, 4].includes(gameRound) && (!isBellEnabled || buzzedCandidateIds.length > 0)) || !candidateId || buzzedCandidateIds.includes(Number(candidateId))) return
    const id = Number(candidateId)
    if (!INITIAL_CANDIDATES.some((candidate) => candidate.id === id)) return
    setBuzzedCandidateIds((current) => current.includes(id) ? current : [...current, id])
    if (!channelRef.current) return
    const result = await channelRef.current.send({
      type: 'broadcast',
      event: 'candidate_buzzed',
      payload: { candidateId: id },
    })
    if (result !== 'ok') console.error('[Olympia Realtime] candidate_buzzed failed:', result)
  }

  const revealRoundTwoCell = (number) => {
    if (!isMc) return
    setRevealedCells((cells) => cells.includes(number) ? cells : [...cells, number])
    broadcast('round_two_state', { action: 'reveal_cell', number })
  }

  const changeClueState = (rowId, action) => {
    if (!isMc) return
    if (action === 'reveal_clue') {
      setClueStates((states) => ({ ...states, [rowId]: { ...states[rowId], revealed: true } }))
    } else if (action === 'brown_clue') {
      setClueStates((states) => ({ ...states, [rowId]: { ...states[rowId], brown: true } }))
    }
    broadcast('round_two_state', { action, rowId })
  }

  const publishScores = async (nextCandidates) => {
    if (!isMc || !channelRef.current) return
    try {
      const result = await channelRef.current.send({
        type: 'broadcast',
        event: 'scores_changed',
        payload: { candidates: nextCandidates.map(({ id, score }) => ({ id, score })) },
      })
      if (result !== 'ok') {
        console.error('[Olympia Realtime] Score broadcast failed:', result)
        setRealtimeStatus('CHANNEL_ERROR')
      }
    } catch (error) {
      console.error('[Olympia Realtime] Score broadcast exception:', error)
      setRealtimeStatus('CHANNEL_ERROR')
    }
  }

  const addScore = (id, points = 5) => {
    if (!isMc) return
    setCandidates((list) => {
      const next = list.map((item) => (item.id === id ? { ...item, score: item.score + points } : item))
      publishScores(next)
      return next
    })
  }

  const goToNextQuestion = () => {
    if (!isMc) return
    setIsAnswerRevealVisible(false)
    broadcast('answer_reveal_changed', { visible: false })
    const nextIndex = (questionIndex + 1) % QUESTIONS.length
    setQuestionIndex(nextIndex)
    setAnsweringId(null)
    setAnswerWindowUntil(0)
    setBuzzedCandidateIds([])
    publishQuestionChange(nextIndex)
  }

  const goToNextRoundThreeQuestion = () => {
    if (!isMc) return
    const nextIndex = (roundThreeQuestionIndex + 1) % ROUND_THREE_QUESTIONS.length
    setRoundThreeQuestionIndex(nextIndex)
    setAnsweringId(null)
    setAnswerWindowUntil(0)
    broadcast('round_three_question_changed', { questionIndex: nextIndex })
  }

  const revealCurrentAnswer = () => {
    if (!isMc || gameRound !== 1) return
    setIsAnswerRevealVisible(true)
    broadcast('answer_reveal_changed', { visible: true })
  }

  const selectQuestion = (index) => {
    if (!isMc || index < 0 || index >= QUESTIONS.length) return
    if (gameRound === 2 && index === questionIndex && isRoundTwoQuestionVisible) {
      setIsRoundTwoQuestionVisible(false)
      broadcast('round_two_question_visibility_changed', { visible: false })
      return
    }
    setQuestionIndex(index)
    if (gameRound === 2) {
      setIsRoundTwoQuestionVisible(true)
      broadcast('round_two_question_visibility_changed', { visible: true })
    }
    setIsAnswerRevealVisible(false)
    broadcast('answer_reveal_changed', { visible: false })
    setAnsweringId(null)
    setAnswerWindowUntil(0)
    setBuzzedCandidateIds([])
    publishQuestionChange(index)
  }

  const goToNextRound = () => {
    if (!isMc) return
    const nextRound = (gameRound % 4) + 1
    setGameRound(nextRound)
    setBuzzedCandidateIds([])
    setIsScoreBarVisible(false)
    if (nextRound !== 0) setIsRoundOneVideoOn(false)
    setAnsweringId(null)
    setShowWinner(false)
    stopAudio('award')
    if (nextRound !== 1) {
      setIsRoundOneMusicOn(false)
      stopAudio('roundOneMusic')
    }
    broadcast('round_changed', { round: nextRound, showWinner: false })
  }

  const toggleScoreBar = () => {
    if (!isMc) return
    const visible = !isScoreBarVisible
    setIsScoreBarVisible(visible)
    if (!visible && gameRound === 2) {
      setIsRoundTwoQuestionVisible(false)
      broadcast('round_two_question_visibility_changed', { visible: false })
    }
    broadcast('visibility_changed', { visible })
  }

  const startCountdown = () => {
    if (!isMc) return
    const token = Date.now()
    const duration = gameRound === 2 ? 15000 : gameRound === 3 ? 30000 : 0
    setCountdownToken(token)
    setAnswerWindowUntil(duration ? token + duration : 0)
    playCountdownSound(gameRound)
    broadcast('countdown_started', { token, round: gameRound, eventId: `${roomCode}:countdown:${token}` })
  }

  const announceWinner = () => {
    if (!isMc || gameRound !== 4 || showWinner) return
    setShowWinner(true)
    playAudio('award', true)
    broadcast('round_changed', { round: 4, showWinner: true, eventId: `${roomCode}:winner:${Date.now()}` })
  }

  const handleMcArrowClick = () => {
    if (!isMc || (gameRound === 4 && showWinner)) return
    if (gameRound === 4) {
      announceWinner()
      return
    }
    goToNextRound()
  }

  const toggleRoundVideo = () => {
    if (!isMc) return
    const visible = !isRoundOneVideoOn
    setIsRoundOneVideoOn(visible)
    broadcast(gameRound === 0 ? 'welcome_video_changed' : 'round_video_changed', { round: gameRound, visible })
  }

  const toggleRoundOneMusic = () => {
    if (!isMc || gameRound !== 1) return
    const enabled = !isRoundOneMusicOn
    setIsRoundOneMusicOn(enabled)
    if (enabled) playAudio('roundOneMusic', true)
    else stopAudio('roundOneMusic')
    // Persist the explicit music intent immediately so an F5 right after this click cannot lose the new state.
    flushMatchSnapshot(buildMatchSnapshot({ isRoundOneMusicOn: enabled }))
    broadcast('round_one_music_changed', { enabled })
  }

  const reset = () => {
    if (!isMc) return
    setCandidates(INITIAL_CANDIDATES)
    publishScores(INITIAL_CANDIDATES)
    setAnsweringId(null)
  }

  const restartMatch = async () => {
    if (!isMc || isRestarting) return
    // Confirm because restart clears the current score and round progress for every contestant.
    if (!window.confirm('Bắt đầu lại trận đấu từ đầu? Toàn bộ điểm và tiến trình hiện tại sẽ được đặt lại.')) return

    setIsRestarting(true)
    try {
      // Flush older writes before the reset so a delayed snapshot cannot overwrite the new initial state.
      if (snapshotDebounceRef.current) window.clearTimeout(snapshotDebounceRef.current)
      await snapshotWriteQueueRef.current

      const initialState = createInitialMatchSnapshot()
      const nextRevision = snapshotRevisionRef.current + 1
      const { data, error } = await supabase.rpc('save_olympia_snapshot', {
        p_room_code: roomCode, p_state: initialState, p_revision: nextRevision,
      })
      if (error) throw error

      const savedRevision = Number(data) || nextRevision
      snapshotRevisionRef.current = Math.max(snapshotRevisionRef.current, savedRevision)
      applyMatchSnapshot(initialState, {
        setCandidates, setAnsweringId, setIsAnswerVisible, setIsScoreBarVisible,
        setIsRoundTwoQuestionVisible, setIsAnswerRevealVisible, setQuestionIndex,
        setRoundThreeQuestionIndex, setGameRound, setShowWinner, setCountdownToken,
        setAnswerWindowUntil, setBuzzedCandidateIds, setIsBellEnabled, setRevealedCells,
        setClueStates, setIsRoundOneMusicOn, setIsRoundOneVideoOn,
      })
      setRoundTwoAnswers([])
      setRoundThreeAnswers([])
      setRoundTwoAnswersLoading(false)
      setRoundThreeAnswersLoading(false)
      audioEventIdsRef.current.clear()
      ;['award', 'roundFourCountdown', 'roundThreeCountdown', 'roundTwoCountdown', 'roundOneMusic'].forEach(stopAudio)

      // Broadcast only after the snapshot is durable; room membership and contestant seats are untouched.
      const eventId = `${roomCode}:restart:${savedRevision}`
      if (!channelRef.current) throw new Error('Kênh realtime chưa sẵn sàng. Trạng thái đã lưu; hãy kết nối lại để đồng bộ các màn hình.')
      const result = await channelRef.current.send({
        type: 'broadcast', event: 'match_restarted', payload: { eventId, revision: savedRevision },
      })
      if (result !== 'ok') throw new Error(`Không thể đồng bộ restart realtime: ${result}`)
    } catch (error) {
      console.error('[Olympia Restart] Không thể bắt đầu lại trận đấu:', error)
      window.alert(error.message || 'Không thể bắt đầu lại trận đấu. Vui lòng thử lại.')
    } finally {
      setIsRestarting(false)
    }
  }

  if (!snapshotReady) {
    return <main className="login"><div className="login-card">Đang khôi phục trận đấu…</div></main>
  }

  return (
    <div className="app">
      <header className="topbar">
        <div className="brand">
          <span className="brand-mark">OLYMPIA</span>
          <span className="brand-sub">Đường lên đỉnh Olympia</span>
        </div>
        <div className="topbar-right">
          <span className={`role-chip ${isMc ? 'role-chip-mc' : 'role-chip-player'}`}>
            {isMc ? 'Chế độ MC' : 'Chế độ thí sinh'}
          </span>
          <span className={`realtime-status ${realtimeStatus === 'SUBSCRIBED' ? 'is-connected' : 'is-disconnected'}`} title={`Phòng: ${roomCode}`}>
            {realtimeStatus === 'SUBSCRIBED' ? 'Đã kết nối trực tiếp' : realtimeStatus === 'CHANNEL_ERROR' || realtimeStatus === 'CLOSED' ? 'Lỗi kết nối trực tiếp' : 'Đang kết nối màn hình…'}
          </span>
          <span className={`camera-status ${cameraStatus === 'connected' ? 'is-connected' : ''}`} title={`Camera: ${cameraStatus}`}>
            {cameraStatus === 'connected' ? 'Camera LAN sẵn sàng' : cameraStatus === 'permission-denied' ? 'Chưa cấp quyền camera' : cameraStatus === 'room-full' ? 'Phòng đã đủ 5 máy' : cameraStatus === 'camera-error' ? 'Không mở được camera' : cameraStatus === 'offline' ? 'Mất kết nối camera' : cameraStatus === 'error' ? 'Lỗi kết nối LAN hoặc trùng vị trí' : cameraStatus === 'signaling' ? 'Đang ghép camera…' : 'Đang mở camera…'}
          </span>
          <button type="button" className="audio-control-btn" onClick={() => {
            const enabled = !audioOutputEnabled
            setAudioOutputEnabled(enabled)
            audioOutputEnabledRef.current = enabled
            if (enabled) {
              // Resume persistent music after the browser's user-gesture audio unlock; do not replay old sound effects.
              // This click is the browser gesture fallback when autoplay was blocked after restoring the MC snapshot.
              if (isMc && gameRound === 1 && isRoundOneMusicOn) resumeAudio('roundOneMusic', true)
              if (gameRound === 4 && showWinner) playAudio('award', true)
              // Start remote microphone streams directly inside the click gesture to satisfy autoplay policies.
              for (const element of audioElementsRef.current.values()) element.play().catch(() => {})
            } else {
              ;['award', 'roundFourCountdown', 'roundThreeCountdown', 'roundTwoCountdown', 'roundOneMusic'].forEach(stopAudio)
              for (const element of audioElementsRef.current.values()) element.pause()
            }
          }}>
            {audioOutputEnabled ? 'Tắt loa' : 'Bật loa'}
          </button>
          {isMc && (
            <button type="button" className="audio-control-btn" onClick={restartMatch} disabled={isRestarting} title="Đặt lại tiến trình, giữ nguyên phòng và vị trí thí sinh">
              {isRestarting ? 'Đang đặt lại…' : 'Bắt đầu lại'}
            </button>
          )}
          <button type="button" className="audio-control-btn" onClick={toggleMic}>
            {micEnabled ? 'Tắt mic' : 'Bật mic'}
          </button>
          <button type="button" className="audio-control-btn" onClick={toggleCamera}>
            {cameraEnabled ? 'Tắt camera' : 'Bật camera'}
          </button>
          <button type="button" className="logout-btn" onClick={onLogout}>
            Đăng xuất
          </button>
        </div>
      </header>

      <audio
        ref={(element) => { musicAudioRefs.current.award = element }}
        src={`${import.meta.env.BASE_URL}Trao_giải_thưởng.mp3`}
        preload="auto"
      />
      <audio
        ref={(element) => { musicAudioRefs.current.roundFourCountdown = element }}
        src={`${import.meta.env.BASE_URL}VĐ_30s.mp3`}
        preload="auto"
      />
      <audio
        ref={(element) => { musicAudioRefs.current.roundTwoCountdown = element }}
        src={`${import.meta.env.BASE_URL}boDem15s.mp3`}
        preload="auto"
      />
      <audio
        ref={(element) => { musicAudioRefs.current.roundThreeCountdown = element }}
        src={`${import.meta.env.BASE_URL}boDem30s.mp3`}
        preload="auto"
      />
      <audio
        ref={(element) => { musicAudioRefs.current.roundOneMusic = element }}
        src={`${import.meta.env.BASE_URL}KĐ_60s_left.mp3`}
        preload="auto"
      />
      <div className="remote-audio-host" aria-hidden="true">
        {Object.entries(remoteStreams).map(([id, stream]) => (
          <audio
            key={id}
            autoPlay
            playsInline
            ref={(element) => {
              if (element) {
                audioElementsRef.current.set(id, element)
                element.srcObject = stream
                if (audioOutputEnabled) element.play().catch(() => {})
              } else {
                audioElementsRef.current.delete(id)
              }
            }}
          />
        ))}
      </div>
      <div className="board">
        <section className="col-left">
          <div className="candidates-row">
            {candidates.map((candidate, index) => (
              <CandidateTile
                key={candidate.id}
                candidate={candidate}
                index={index}
                isActive={candidate.id === answeringId}
                isMc={isMc}
                onSelect={selectCandidate}
                stream={getCameraStream(`candidate-${candidate.id}`)}
              />
            ))}
          </div>

          <div className={`stage-wrap${gameRound > 1 && gameRound < 4 ? ' round-two' : ''}${isScoreBarVisible && (gameRound === 2 || gameRound === 3) ? ' has-round-question' : ''}`}>
            {isAnswerVisible ? (
              <AnswerFrame visible candidates={gameRound === 2 || gameRound === 3 ? candidates : undefined} answers={gameRound === 2 ? roundTwoAnswers : gameRound === 3 ? roundThreeAnswers : undefined} round={gameRound} questionIndex={roundThreeQuestionIndex} loading={(gameRound === 2 && roundTwoAnswersLoading) || (gameRound === 3 && roundThreeAnswersLoading)} />
            ) : (
              <>
            {gameRound === 0 ? (
              <MainStage
                candidate={answering || { name: MC_NAME }}
                stream={answering ? getCameraStream(`candidate-${answering.id}`) : getCameraStream('mc')}
                videoUrl={isRoundOneVideoOn ? `${import.meta.env.BASE_URL}Olympia_27_Intro.mp4` : ''}
              />
            ) : gameRound === 1 || gameRound === 4 ? (
              <>
                <MainStage candidate={(gameRound === 4 && showWinner ? winner : answering) || { name: MC_NAME }} isWinner={gameRound === 4 && showWinner} stream={(gameRound === 4 && showWinner ? winner : answering) ? getCameraStream(`candidate-${(gameRound === 4 && showWinner ? winner : answering).id}`) : getCameraStream('mc')} videoUrl={isRoundOneVideoOn ? `${import.meta.env.BASE_URL}${({ 1: 'khoi_dong.mp4', 2: 'vtnv-vong2.mp4', 3: 'vong3.mp4', 4: 'vong4.mp4' })[gameRound]}` : ''} />
                {gameRound === 4 && showWinner && (
                  <div className="champion-fireworks" aria-hidden="true">
                    {['burst-one', 'burst-two', 'burst-three', 'burst-four'].map((burstClass) => (
                      <span
                        key={burstClass}
                        className={`champion-firework ${burstClass}`}
                        onAnimationIteration={(event) => {
                          const firework = event.currentTarget;
                          firework.style.left = `${5 + Math.random() * 78}vw`;
                          firework.style.top = `${4 + Math.random() * 72}vh`;
                        }}
                      />
                    ))}
                  </div>
                )}
                {isScoreBarVisible && !(gameRound === 4 && showWinner) && <ScoreQuestionBar
                  key={gameRound}
                  candidates={candidates}
                  question={currentQuestion.text}
                  onNextQuestion={goToNextQuestion}
                  timer={TIMER}
                  answering={answering}
                  isMc={isMc}
                  onScoreClick={addScore}
                  showCountdown={gameRound === 4}
                  showFinishScores={gameRound === 4}
                  countdownToken={countdownToken}
                  onStartCountdown={startCountdown}
                  questionIndex={questionIndex}
                  round={gameRound}
                  onRevealAnswer={revealCurrentAnswer}
                  revealedAnswer={currentQuestion.answer}
                  isAnswerRevealVisible={gameRound === 1 && isAnswerRevealVisible}
                />}
              </>
            ) : (
              <>
                {isScoreBarVisible && <RoundTwoFrames candidates={candidates} buzzedCandidateIds={buzzedCandidateIds} question={gameRound === 3 ? currentRoundThreeQuestion : currentQuestion} onNextRoundThreeQuestion={goToNextRoundThreeQuestion} isMc={isMc} onSelectQuestion={selectQuestion} round={gameRound} roundTitle={ROUND_NAMES[gameRound - 1]} countdownToken={countdownToken} onStartCountdown={startCountdown} revealedCells={revealedCells} clueStates={clueStates} onRevealCell={revealRoundTwoCell} onClueAction={changeClueState} isRoundTwoQuestionVisible={gameRound === 2 && isRoundTwoQuestionVisible} activeQuestionIndex={questionIndex} />}
                <MainStage candidate={answering || { name: MC_NAME }} stream={answering ? getCameraStream(`candidate-${answering.id}`) : getCameraStream('mc')} className={gameRound === 3 ? 'round-three-main-stage' : '' } videoUrl={isRoundOneVideoOn ? `${import.meta.env.BASE_URL}${({ 2: 'vtnv-vong2.mp4', 3: 'vong3.mp4' })[gameRound]}` : ''} />

              </>
            )}
          </> 
            )}
          </div>
        </section>

        <aside className="col-right">
          {isMc && gameRound !== 0 && (
            <ControlPanel
              candidates={candidates}
              onAddScore={addScore}
              answeringId={answeringId}
              onSelect={selectCandidate}
              onReset={reset}
            />
          )}
          {(gameRound !== 0 || isMc) && <QuestionPanel
            isWelcomeRound={gameRound === 0}
            question={currentQuestion.text}
            questionNumber={gameRound === 1 ? questionIndex + 1 : null}
            isMc={isMc}
            isScoreBarVisible={isScoreBarVisible}
            isRoundTwo={gameRound === 2 || gameRound === 3}
            isAnswerWindowOpen={Boolean(answerWindowUntil && Date.now() < answerWindowUntil)}
            onToggleScoreBar={toggleScoreBar}
            isAnswerVisible={isAnswerVisible}
            onToggleAnswer={toggleAnswerFrame}
            showAnswerToggle={gameRound === 2 || gameRound === 3}
            showMusicToggle={gameRound === 1 && isMc}
            showVideoToggle={isMc && gameRound >= 0 && gameRound <= 4}
            showBellToggle={isMc && [1, 4].includes(gameRound)}
            isBellEnabled={isBellEnabled}
            onToggleBell={toggleBellPermission}
            isRoundOneVideoOn={isRoundOneVideoOn}
            onToggleRoundOneVideo={toggleRoundVideo}
            isRoundOneMusicOn={isRoundOneMusicOn}
            onToggleRoundOneMusic={toggleRoundOneMusic}
          />}
          {!isMc && [1, 2, 4].includes(gameRound) && (
            <button type="button" className="frame bell" onClick={buzzIn} disabled={buzzedCandidateIds.includes(Number(candidateId)) || ([1, 4].includes(gameRound) && (!isBellEnabled || buzzedCandidateIds.length > 0))} aria-label="Bấm chuông giành quyền trả lời" aria-pressed={buzzedCandidateIds.includes(Number(candidateId))} title={buzzedCandidateIds.includes(Number(candidateId)) ? 'Bạn đã bấm chuông' : ([1, 4].includes(gameRound) && !isBellEnabled) ? 'MC chưa cho phép bấm chuông' : 'Bấm chuông'}>
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M18 9a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" />
                <path d="M10 21h4" />
              </svg>
            </button>
          )}
          <McPanel
            stream={getCameraStream('mc')}
            isMc={isMc}
            onNextRound={handleMcArrowClick}
            nextRound={gameRound === 4 ? (showWinner ? 'Đã công bố kết quả' : 'Công bố kết quả') : ROUND_NAMES[gameRound % 4]}
            disabled={gameRound === 4 && showWinner}
          />
        </aside>
      </div>
    </div>
  )
}
