"use client"

import { useState, useEffect, useRef, useCallback } from 'react'
import { useRouter, useParams } from 'next/navigation'
import {
  CheckCircle, Clock, BookOpen,
  ChevronLeft, ChevronRight, Menu, X,
  Loader2, Award, AlertTriangle, PlayCircle
} from 'lucide-react'

interface Lesson {
  _id: string
  title: string
  duration: number
  order: number
  videoUrl: string
}

interface Course {
  _id: string
  title: string
  lessons: Lesson[]
}

interface LessonProgress {
  _id: string
  completed: boolean
  progress: number
}

interface Enrollment {
  _id: string
  course: Course
  progress: number
  completed: boolean
  lessonsWithProgress?: LessonProgress[]
}

export default function LearnPage() {
  const router = useRouter()
  const params = useParams()
  const courseId = params?.id as string

  const playerRef = useRef<any>(null)
  const progressIntervalRef = useRef<NodeJS.Timeout | null>(null)
  const lastPositionRef = useRef<number>(0)
  const legitWatchedSegmentsRef = useRef<Array<{ start: number; end: number }>>([])
  const skipDetectedRef = useRef<boolean>(false)
  const isTrackingRef = useRef<boolean>(false)
  const isSavingRef = useRef<boolean>(false)                 // FIX: use ref instead of state to avoid stale closures
  const lastSavedMilestoneRef = useRef<number>(0)           // FIX: track last % milestone we saved at
  const durationRef = useRef<number>(0)                     // FIX: keep duration in ref so interval can read it

  const [enrollment, setEnrollment] = useState<Enrollment | null>(null)
  const [currentLesson, setCurrentLesson] = useState<Lesson | null>(null)
  const [completedLessonsRef] = useState<{ current: string[] }>({ current: [] })  // FIX: ref-like object for initial lesson selection
  const [completedLessons, setCompletedLessons] = useState<string[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const [isSidebarOpen, setIsSidebarOpen] = useState(true)
  const [isPlaying, setIsPlaying] = useState(false)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const [isSaving, setIsSaving] = useState(false)
  const [refreshTrigger, setRefreshTrigger] = useState(0)
  const [showSkipWarning, setShowSkipWarning] = useState(false)
  const [actualWatchedPercentage, setActualWatchedPercentage] = useState(0)
  const [playerReady, setPlayerReady] = useState(false)

  // ─── Auth guard ───────────────────────────────────────────────
  useEffect(() => {
    const token = localStorage.getItem('student_token') || localStorage.getItem('auth_token')
    if (!token) {
      router.push('/login/user')
      return
    }
    if (courseId) fetchCourseProgress()
  }, [courseId, refreshTrigger])

  // ─── Fetch enrollment + progress ──────────────────────────────
  const fetchCourseProgress = async () => {
    setIsLoading(true)
    try {
      const token = localStorage.getItem('student_token') || localStorage.getItem('auth_token')
      const response = await fetch(`http://localhost:3000/api/${courseId}/progress`, {
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' }
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.error || 'Failed to load course')

      setEnrollment(data.enrollment)

      // FIX: build completed list synchronously before using it for lesson selection
      const completed: string[] = data.enrollment?.lessonsWithProgress
        ? data.enrollment.lessonsWithProgress.filter((lp: LessonProgress) => lp.completed).map((lp: LessonProgress) => lp._id)
        : []

      completedLessonsRef.current = completed   // FIX: write to ref immediately so selection logic below sees it
      setCompletedLessons(completed)

      // FIX: use local `completed` variable — not the stale state — for first-lesson selection
      if (data.enrollment?.course?.lessons?.length > 0) {
        const sorted = [...data.enrollment.course.lessons].sort((a: Lesson, b: Lesson) => a.order - b.order)
        const firstIncomplete = sorted.find((l: Lesson) => !completed.includes(l._id))
        setCurrentLesson(prev => {
          // Don't override if user already selected a lesson (prev is set and still valid)
          if (prev && sorted.find((l: Lesson) => l._id === prev._id)) return prev
          return firstIncomplete || sorted[0]
        })
      }
    } catch (err: any) {
      setError(err.message)
    } finally {
      setIsLoading(false)
    }
  }

  // ─── YouTube player lifecycle ──────────────────────────────────
  useEffect(() => {
    if (!currentLesson) return

    const initWhenReady = () => initializePlayer()

    if (!(window as any).YT || !(window as any).YT.Player) {
      // Script not yet loaded — append it once and hook onYouTubeIframeAPIReady
      if (!document.querySelector('script[src="https://www.youtube.com/iframe_api"]')) {
        const tag = document.createElement('script')
        tag.src = 'https://www.youtube.com/iframe_api'
        document.head.appendChild(tag)
      }
      ;(window as any).onYouTubeIframeAPIReady = initWhenReady
    } else {
      // API already loaded — initialize directly
      initWhenReady()
    }

    return () => { cleanupPlayer() }
  }, [currentLesson])

  const initializePlayer = () => {
    if (!currentLesson) return
    const videoId = getYouTubeVideoId(currentLesson.videoUrl)
    if (!videoId) return

    cleanupPlayer()

    // FIX: always destroy old player div content and recreate the target div
    const container = document.getElementById('youtube-player-container')
    if (container) {
      container.innerHTML = '<div id="youtube-player"></div>'
    }

    playerRef.current = new (window as any).YT.Player('youtube-player', {
      height: '100%',
      width: '100%',
      videoId,
      playerVars: { autoplay: 0, controls: 1, modestbranding: 1, rel: 0 },
      events: {
        onReady: onPlayerReady,
        onStateChange: onPlayerStateChange
      }
    })
  }

  const cleanupPlayer = () => {
    stopProgressTracking()
    if (playerRef.current) {
      try { playerRef.current.destroy() } catch (_) {}
      playerRef.current = null
    }
    lastPositionRef.current = 0
    legitWatchedSegmentsRef.current = []
    skipDetectedRef.current = false
    isTrackingRef.current = false
    isSavingRef.current = false
    lastSavedMilestoneRef.current = 0
    durationRef.current = 0
    setPlayerReady(false)
    setIsPlaying(false)
    setCurrentTime(0)
    setDuration(0)
    setActualWatchedPercentage(0)
  }

  const onPlayerReady = (event: any) => {
    const dur = event.target.getDuration()
    durationRef.current = dur
    setDuration(dur)
    setPlayerReady(true)
    lastPositionRef.current = 0
  }

  const onPlayerStateChange = async (event: any) => {
    const YT_PLAYING = 1, YT_PAUSED = 2, YT_ENDED = 0

    if (event.data === YT_PLAYING) {
      // FIX: re-read duration here in case onPlayerReady fired before player fully loaded
      if (durationRef.current === 0 && playerRef.current) {
        const dur = playerRef.current.getDuration()
        durationRef.current = dur
        setDuration(dur)
      }
      setIsPlaying(true)
      startProgressTracking()
    } else if (event.data === YT_PAUSED) {
      setIsPlaying(false)
      stopProgressTracking()
      await saveProgress(false, currentLesson ?? undefined, durationRef.current)
    } else if (event.data === YT_ENDED) {
      setIsPlaying(false)
      stopProgressTracking()
      // Pass current lesson + duration explicitly — state/refs are still valid here
      await saveProgress(true, currentLesson ?? undefined, durationRef.current)
      setTimeout(() => handleNextLesson(), 3000)
    }
  }

  // ─── Progress tracking interval ───────────────────────────────
  const startProgressTracking = () => {
    if (progressIntervalRef.current) clearInterval(progressIntervalRef.current)
    isTrackingRef.current = true

    progressIntervalRef.current = setInterval(async () => {
      if (!playerRef.current || !isTrackingRef.current) return

      try {
        const current: number = playerRef.current.getCurrentTime()
        const oldTime = lastPositionRef.current
        const timeDiff = current - oldTime

        setCurrentTime(current)

        if (timeDiff > 5 && oldTime > 0) {
          // User skipped forward
          skipDetectedRef.current = true
          setShowSkipWarning(true)
          setTimeout(() => setShowSkipWarning(false), 5000)
        } else if (timeDiff > 0 && timeDiff <= 5) {
          // Legitimate watch segment
          legitWatchedSegmentsRef.current.push({ start: oldTime, end: current })

          // Calculate unique watched %
          let totalWatched = 0
          for (const seg of legitWatchedSegmentsRef.current) {
            totalWatched += seg.end - seg.start
          }
          const dur = durationRef.current
          const pct = dur > 0 ? Math.min(100, Math.round((totalWatched / dur) * 100)) : 0
          setActualWatchedPercentage(pct)

          // FIX: save to DB at every 5% milestone (5, 10, 15, … 95, 100)
          const milestone = Math.floor(pct / 5) * 5
          if (milestone > 0 && milestone > lastSavedMilestoneRef.current) {
            lastSavedMilestoneRef.current = milestone
            await saveProgress(false)
          }
        }

        lastPositionRef.current = current
      } catch (_) {}
    }, 1000)
  }

  const stopProgressTracking = () => {
    if (progressIntervalRef.current) {
      clearInterval(progressIntervalRef.current)
      progressIntervalRef.current = null
    }
    isTrackingRef.current = false
  }

  // ─── Save progress to backend ─────────────────────────────────
  // lessonOverride + durationOverride let switchToLesson pass values explicitly
  // so we never read stale React state or a zeroed-out ref after cleanupPlayer.
  const saveProgress = async (
    isVideoEnded: boolean,
    lessonOverride?: Lesson,
    durationOverride?: number
  ) => {
    const lessonToSave = lessonOverride ?? currentLesson
    const durToSave    = durationOverride ?? durationRef.current

    if (!lessonToSave || !courseId) return

    // video_ended / flush saves must NEVER be blocked by the milestone guard.
    // Only deduplicate non-critical milestone saves that are already in-flight.
    if (isSavingRef.current && !isVideoEnded) return
    isSavingRef.current = true
    setIsSaving(true)

    // Snapshot segments NOW before anything can clear them
    const segmentsSnapshot = [...legitWatchedSegmentsRef.current]
    const currentTimeSaved = playerRef.current?.getCurrentTime?.() ?? lastPositionRef.current

    try {
      const token = localStorage.getItem('student_token') || localStorage.getItem('auth_token')

      const response = await fetch(
        `http://localhost:3000/api/${courseId}/lesson/${lessonToSave._id}/track`,
        {
          method: 'POST',
          headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
          body: JSON.stringify({
            currentTime: currentTimeSaved,
            duration: durToSave,
            eventType: isVideoEnded ? 'video_ended' : 'segment_watched',
            skipDetected: skipDetectedRef.current,
            watchedSegments: segmentsSnapshot
          })
        }
      )

      const data = await response.json()

      if (response.ok && data.data?.lessonCompleted) {
        setCompletedLessons(prev => {
          if (prev.includes(lessonToSave._id)) return prev
          return [...prev, lessonToSave._id]
        })
        setTimeout(() => setRefreshTrigger(prev => prev + 1), 500)
      } else if (isVideoEnded && skipDetectedRef.current) {
        setShowSkipWarning(true)
        setTimeout(() => setShowSkipWarning(false), 5000)
      }
    } catch (_) {
    } finally {
      isSavingRef.current = false
      setIsSaving(false)
    }
  }

  // ─── Utilities ────────────────────────────────────────────────
  const getYouTubeVideoId = (url: string): string | null => {
    if (!url) return null
    const match = url.match(
      /(?:youtube\.com\/(?:[^/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/)([^"&?/\s]{11})/
    )
    return match ? match[1] : null
  }

  const handlePlayVideo = () => { if (playerRef.current) playerRef.current.playVideo() }

  const handleNextLesson = useCallback(async () => {
    if (!enrollment || !currentLesson) return
    const sorted = [...enrollment.course.lessons].sort((a, b) => a.order - b.order)
    const idx = sorted.findIndex(l => l._id === currentLesson._id)
    if (idx < sorted.length - 1) await switchToLesson(sorted[idx + 1])
  }, [enrollment, currentLesson])

  const handlePreviousLesson = async () => {
    if (!enrollment || !currentLesson) return
    const sorted = [...enrollment.course.lessons].sort((a, b) => a.order - b.order)
    const idx = sorted.findIndex(l => l._id === currentLesson._id)
    if (idx > 0) await switchToLesson(sorted[idx - 1])
  }

  const switchToLesson = async (lesson: Lesson) => {
    // Capture lesson+duration BEFORE cleanupPlayer zeros them out
    const outgoingLesson    = currentLesson
    const outgoingDuration  = durationRef.current
    stopProgressTracking()
    // Flush in-memory segments to DB for the lesson we're leaving
    if (outgoingLesson && legitWatchedSegmentsRef.current.length > 0) {
      await saveProgress(false, outgoingLesson, outgoingDuration)
    }
    cleanupPlayer()
    setCurrentLesson(lesson)
    setShowSkipWarning(false)
  }

  const handleLessonSelect = async (lesson: Lesson) => {
    if (currentLesson?._id === lesson._id) { setIsSidebarOpen(false); return }
    await switchToLesson(lesson)
    setIsSidebarOpen(false)
  }

  const isLessonCompleted = (lessonId: string) => completedLessons.includes(lessonId)

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60)
    const s = Math.floor(seconds % 60)
    return `${m}:${s.toString().padStart(2, '0')}`
  }

  // ─── Derived values ───────────────────────────────────────────
  const sortedLessons = enrollment
    ? [...enrollment.course.lessons].sort((a, b) => a.order - b.order)
    : []
  const totalLessons = sortedLessons.length
  const currentIndex = currentLesson ? sortedLessons.findIndex(l => l._id === currentLesson._id) : -1
  const isCurrentCompleted = currentLesson ? isLessonCompleted(currentLesson._id) : false
  const courseProgress = totalLessons > 0 ? Math.round((completedLessons.length / totalLessons) * 100) : 0

  // ─── Render guards ────────────────────────────────────────────
  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-white">
        <div className="text-center">
          <Loader2 className="h-12 w-12 animate-spin text-orange-500 mx-auto mb-4" />
          <p className="text-[#505050]">Loading your course...</p>
        </div>
      </div>
    )
  }

  if (error || !enrollment) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-white">
        <div className="text-center">
          <p className="text-red-500 mb-4">{error || 'Course not found'}</p>
          <button
            onClick={() => router.push('/user/my-courses')}
            className="px-6 py-3 bg-orange-500 hover:bg-orange-600 text-white rounded-lg font-medium transition-colors"
          >
            Back to Courses
          </button>
        </div>
      </div>
    )
  }

  // ─── Main render ──────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-white">

      {/* ── TOASTS ── */}
      <div className="fixed top-6 right-6 z-50 flex flex-col gap-3 pointer-events-none">
        {showSkipWarning && (
          <div className="pointer-events-auto bg-white border border-red-200 rounded-lg shadow-lg p-4 flex items-start gap-3 w-80">
            <div className="p-1.5 bg-red-100 rounded-md flex-shrink-0">
              <AlertTriangle className="h-4 w-4 text-red-600" />
            </div>
            <div className="flex-1">
              <p className="text-sm font-semibold text-red-800">Timeline skipping detected!</p>
              <p className="text-xs text-red-500 mt-0.5">Watch without skipping to mark as completed.</p>
            </div>
            <button onClick={() => setShowSkipWarning(false)} className="flex-shrink-0 text-gray-400 hover:text-gray-600">
              <X className="h-4 w-4" />
            </button>
          </div>
        )}
        {isSaving && (
          <div className="pointer-events-auto bg-white border border-blue-200 rounded-lg shadow-lg p-4 flex items-center gap-3 w-80">
            <Loader2 className="h-4 w-4 text-blue-600 animate-spin flex-shrink-0" />
            <p className="text-sm text-blue-700">Saving your progress...</p>
          </div>
        )}
      </div>

      {/* ── HEADER ── */}
      <div className="bg-white border-b sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 h-20 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button onClick={() => router.push('/user/my-courses')} className="p-2 hover:bg-gray-100 rounded-lg">
              <ChevronLeft className="h-6 w-6 text-black" />
            </button>
            <div>
              <h1 className="font-semibold text-gray-800 text-xl">{enrollment.course.title}</h1>
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <span>{completedLessons.length}/{totalLessons} lessons</span>
                <span>•</span>
                <span className="font-medium text-orange-600">{courseProgress}% complete</span>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="hidden md:flex items-center gap-3">
              <div className="text-right">
                <div className="text-sm text-gray-500">Progress</div>
                <div className="text-base font-bold text-gray-800">{courseProgress}%</div>
              </div>
              <div className="w-32 h-2.5 bg-gray-200 overflow-hidden rounded-full">
                <div className="h-full bg-orange-500 transition-all" style={{ width: `${courseProgress}%` }} />
              </div>
            </div>
            <button onClick={() => setIsSidebarOpen(!isSidebarOpen)} className="lg:hidden p-2">
              {isSidebarOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* ── BODY ── */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8 lg:px-14 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">

          {/* ── SIDEBAR ── */}
          <div className={`lg:col-span-1 ${isSidebarOpen ? 'block' : 'hidden'} lg:block`}>
            <div className="bg-white border border-gray-200 rounded-lg hover:shadow-lg transition-shadow sticky top-24">
              <div className="p-4 border-b border-gray-200">
                <div className="flex justify-between items-center mb-3">
                  <h2 className="font-semibold text-black">Course Lessons</h2>
                  <span className="px-2 py-1 text-xs text-black border border-gray-300 rounded">
                    {completedLessons.length}/{totalLessons}
                  </span>
                </div>
                <div className="h-1.5 bg-gray-200 rounded-full overflow-hidden">
                  <div className="h-full bg-orange-500 rounded-full transition-all" style={{ width: `${courseProgress}%` }} />
                </div>
                <p className="text-xs text-[#505050] mt-1">{courseProgress}% complete</p>
              </div>

              <div className="max-h-[calc(100vh-220px)] overflow-y-auto">
                {sortedLessons.map((lesson, index) => {
                  const isCompleted = isLessonCompleted(lesson._id)
                  const isCurrent = currentLesson?._id === lesson._id

                  return (
                    <button
                      key={lesson._id}
                      onClick={() => handleLessonSelect(lesson)}
                      className={`w-full text-left p-4 border-b border-gray-100 hover:bg-gray-50 transition-colors ${
                        isCurrent ? 'bg-orange-50 border-l-4 border-l-orange-500' : ''
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <div className={`w-8 h-8 rounded flex items-center justify-center text-xs font-bold flex-shrink-0 border ${
                          isCompleted
                            ? 'bg-green-50 border-green-300 text-green-600'
                            : isCurrent
                            ? 'bg-orange-50 border-orange-300 text-orange-600'
                            : 'bg-white border-gray-300 text-black'
                        }`}>
                          {isCompleted ? <CheckCircle className="h-4 w-4" /> : index + 1}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className={`text-sm font-medium line-clamp-2 ${isCompleted ? 'text-[#505050]' : 'text-black'}`}>
                            {lesson.title}
                          </p>
                          <div className="flex items-center gap-2 mt-1 flex-wrap">
                            <span className="flex items-center gap-1 text-xs text-[#505050]">
                              <Clock className="h-3 w-3" />
                              {lesson.duration} min
                            </span>
                            {isCompleted && (
                              <span className="text-xs text-black border border-gray-300 px-2 py-0.5 rounded">Done</span>
                            )}
                          </div>
                        </div>
                      </div>
                    </button>
                  )
                })}
              </div>

              {completedLessons.length === totalLessons && totalLessons > 0 && (
                <div className="p-4 bg-orange-500 rounded-b-lg">
                  <div className="flex items-center justify-center gap-2 text-white">
                    <Award className="h-5 w-5" />
                    <span className="font-semibold text-sm">Course Completed!</span>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* ── MAIN CONTENT ── */}
          <div className="lg:col-span-3">
            {currentLesson ? (
              <div className="space-y-4 sm:space-y-6">

                {/* Video Player */}
                <div className="bg-white border border-gray-200 rounded-lg overflow-hidden hover:shadow-lg transition-shadow">
                  <div className="relative bg-black" style={{ paddingBottom: '56.25%' }}>
                    {/* FIX: wrapper div so we can replace inner div on lesson switch */}
                    <div id="youtube-player-container" className="absolute inset-0">
                      <div id="youtube-player" />
                    </div>
                    {!isPlaying && playerReady && (
                      <div className="absolute inset-0 flex items-center justify-center bg-black/40 z-10">
                        <button
                          onClick={handlePlayVideo}
                          className="p-4 bg-orange-500 hover:bg-orange-600 rounded-full transition-colors"
                        >
                          <PlayCircle className="h-10 w-10 text-white" />
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Video footer */}
                  <div className="p-4 border-t border-gray-200">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-3 flex-wrap">
                        <span className="flex items-center gap-1 text-sm text-[#505050]">
                          <Clock className="h-4 w-4" />
                          {formatTime(currentTime)} / {formatTime(duration)}
                        </span>
                        {skipDetectedRef.current && (
                          <span className="flex items-center gap-1 text-xs text-red-600 border border-red-300 px-2 py-0.5 rounded">
                            <AlertTriangle className="h-3 w-3" />
                            Skip detected
                          </span>
                        )}
                      </div>
                      {isCurrentCompleted ? (
                        <span className="flex items-center gap-1 text-sm font-semibold text-green-600 border border-green-300 px-3 py-1 rounded">
                          <CheckCircle className="h-4 w-4" />
                          Completed
                        </span>
                      ) : (
                        <span className="text-sm font-semibold text-black border border-gray-300 px-3 py-1 rounded">
                          {actualWatchedPercentage}% watched
                        </span>
                      )}
                    </div>
                    <div className="h-1.5 bg-gray-200 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${
                          isCurrentCompleted ? 'bg-green-500' : skipDetectedRef.current ? 'bg-red-500' : 'bg-orange-500'
                        }`}
                        style={{ width: `${isCurrentCompleted ? 100 : actualWatchedPercentage}%` }}
                      />
                    </div>
                  </div>
                </div>

                {/* Lesson Info */}
                <div className="bg-white border border-gray-200 rounded-lg p-4 sm:p-5 hover:shadow-lg transition-shadow">
                  <div className="flex items-center gap-2 mb-3 flex-wrap">
                    <span className="px-2 sm:px-3 py-1 text-xs sm:text-sm text-black border border-gray-300 rounded">
                      Lesson {currentLesson.order || currentIndex + 1}
                    </span>
                    <span className="px-2 sm:px-3 py-1 text-xs sm:text-sm text-black border border-gray-300 rounded flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {currentLesson.duration} min
                    </span>
                    {isCurrentCompleted ? (
                      <span className="flex items-center gap-1 text-xs sm:text-sm text-green-600 border border-green-300 px-2 sm:px-3 py-1 rounded">
                        <CheckCircle className="h-3 w-3" />
                        Completed
                      </span>
                    ) : (
                      <span className={`text-xs sm:text-sm border px-2 sm:px-3 py-1 rounded ${
                        skipDetectedRef.current ? 'text-red-600 border-red-300' : 'text-orange-500 border-orange-300'
                      }`}>
                        {actualWatchedPercentage >= 85 ? 'Ready to complete' : skipDetectedRef.current ? 'Skipping detected' : 'Keep watching'}
                      </span>
                    )}
                  </div>

                  <h2 className="text-lg sm:text-xl text-black font-semibold mb-3">{currentLesson.title}</h2>

                  {skipDetectedRef.current && (
                    <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
                      <p className="text-sm text-red-700 font-medium flex items-center gap-1">
                        <AlertTriangle className="h-4 w-4" />
                        Timeline skipping detected!
                      </p>
                      <p className="text-xs text-red-600 mt-1">
                        Watch without skipping to mark as completed.
                      </p>
                    </div>
                  )}
                </div>

                {/* Navigation */}
                <div className="bg-white border border-gray-200 rounded-lg p-4 hover:shadow-lg transition-shadow">
                  <div className="flex items-center justify-between">
                    <button
                      onClick={handlePreviousLesson}
                      disabled={currentIndex === 0}
                      className={`px-4 sm:px-5 py-2.5 rounded-lg font-medium flex items-center gap-2 text-sm sm:text-base transition-colors border ${
                        currentIndex === 0
                          ? 'border-gray-200 text-gray-400 cursor-not-allowed bg-white'
                          : 'border-gray-300 text-black hover:bg-gray-50'
                      }`}
                    >
                      <ChevronLeft className="h-4 w-4" />
                      Previous
                    </button>

                    <div className="text-center">
                      <p className="text-xs text-[#505050] mb-1">{currentIndex + 1} of {totalLessons}</p>
                      <div className="w-24 sm:w-32 h-1.5 bg-gray-200 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-orange-500 rounded-full transition-all"
                          style={{ width: `${((currentIndex + 1) / totalLessons) * 100}%` }}
                        />
                      </div>
                    </div>

                    <button
                      onClick={handleNextLesson}
                      disabled={currentIndex === totalLessons - 1}
                      className={`px-4 sm:px-5 py-2.5 rounded-lg font-medium flex items-center gap-2 text-sm sm:text-base transition-colors ${
                        currentIndex === totalLessons - 1
                          ? 'bg-gray-100 text-gray-400 cursor-not-allowed border border-gray-200'
                          : 'bg-orange-500 hover:bg-orange-600 text-white'
                      }`}
                    >
                      Next
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>

              </div>
            ) : (
              <div className="bg-white border border-gray-200 rounded-lg hover:shadow-lg transition-shadow flex items-center justify-center h-96">
                <div className="text-center">
                  <BookOpen className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                  <p className="text-[#505050]">Select a lesson to begin learning</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}