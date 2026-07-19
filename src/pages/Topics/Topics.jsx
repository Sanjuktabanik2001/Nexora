import { useState, useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { MdSearch, MdArrowBack, MdAccessTime, MdMenuBook, MdCheckCircle, MdCircle, MdLock } from 'react-icons/md'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { useAppContext } from '../../context/AppContext'
import styles from './Topics.module.scss'

function Topics() {
  const { t } = useTranslation()
  const { topicProgress, authAxios, refreshTopics, refreshDashboard } = useAppContext()

  // ── List view state ──
  const [topicsData, setTopicsData]   = useState([])
  const [loading, setLoading]         = useState(true)
  const [search, setSearch]           = useState('')
  const [activeFilter, setActiveFilter] = useState('all')

  // ── View router ──
  const [view, setView]           = useState('list')   // 'list' | 'detail' | 'lesson'
  const [activeTopic, setActiveTopic]   = useState(null)
  const [lessons, setLessons]           = useState([])
  const [lessonsLoading, setLessonsLoading] = useState(false)
  const [activeLesson, setActiveLesson] = useState(null)
  const [doneInSession, setDoneInSession] = useState(new Set())

  useEffect(() => {
    authAxios('get', '/topics')
      .then(res => setTopicsData(
        res.data.map(t => ({ ...t, id: t.topicId, lessons: t.totalLessons }))
      ))
      .catch(err => console.error('Failed to load topics:', err))
      .finally(() => setLoading(false))
  }, [])

  const filters = [
    { id: 'all',     label: 'All Topics' },
    { id: 'mongodb', label: 'MongoDB' },
    { id: 'express', label: 'Express.js' },
    { id: 'react',   label: 'React' },
    { id: 'node',    label: 'Node.js' },
  ]

  const progressMap = Object.fromEntries(
    (topicProgress || []).map((tp) => [tp.topicId, tp])
  )

  const topics = topicsData.map((t) => ({
    ...t,
    progress: progressMap[t.id]?.progressPct ?? 0,
    status:   progressMap[t.id]?.status ?? 'not_started',
  }))

  const filtered = topics.filter((topic) => {
    const matchesFilter = activeFilter === 'all' || topic.category === activeFilter
    const matchesSearch = topic.title.toLowerCase().includes(search.toLowerCase())
    return matchesFilter && matchesSearch
  })

  // ── Open topic detail ──
  const openTopic = async (topic) => {
    setActiveTopic(topic)
    setView('detail')
    setLessonsLoading(true)
    globalThis.scrollTo(0, 0)
    try {
      const res = await authAxios('get', `/topics/${topic.id}/lessons`)
      setLessons(res.data)
    } catch (err) {
      console.error('Failed to load lessons:', err)
    } finally {
      setLessonsLoading(false)
    }
  }

  // ── Open individual lesson (fetch full content) ──
  const openLesson = async (lesson) => {
    if (lesson.content) {
      setActiveLesson(lesson)
      setView('lesson')
      globalThis.scrollTo(0, 0)
      return
    }
    try {
      const res = await authAxios('get', `/topics/${activeTopic.id}/lessons/${lesson.lessonId}`)
      setActiveLesson(res.data)
    } catch (err) {
      console.error('Failed to load lesson content:', err)
      setActiveLesson(lesson)
    }
    setView('lesson')
    globalThis.scrollTo(0, 0)
  }

  // ── Mark lesson complete from the list view (circle click) ──
  const markLessonFromList = async (lesson, e) => {
    e.stopPropagation()
    if (doneInSession.has(lesson.lessonId)) return

    try {
      await authAxios('post', `/progress/topics/${activeTopic.id}/start`, {
        topicTitle: activeTopic.title,
        topicCategory: activeTopic.category,
        totalLessons: lessons.length,
      })
      const res = await authAxios('post', `/progress/topics/${activeTopic.id}/lesson`, {
        durationMinutes: parseInt(lesson.duration) || 5,
      })
      setDoneInSession(prev => new Set([...prev, lesson.lessonId]))
      setActiveTopic(prev => ({
        ...prev,
        progress: res.data.progressPct,
        status: res.data.status,
      }))
      await refreshTopics()
      await refreshDashboard()
    } catch (err) {
      console.error('Failed to mark lesson:', err)
    }
  }

  // ── Mark lesson complete and advance ──
  const markComplete = async () => {
    if (!activeLesson || doneInSession.has(activeLesson.lessonId)) {
      goNextLesson()
      return
    }

    try {
      await authAxios('post', `/progress/topics/${activeTopic.id}/start`, {
        topicTitle: activeTopic.title,
        topicCategory: activeTopic.category,
        totalLessons: lessons.length,
      })
      const res = await authAxios('post', `/progress/topics/${activeTopic.id}/lesson`, {
        durationMinutes: parseInt(activeLesson.duration) || 5,
      })
      setDoneInSession(prev => new Set([...prev, activeLesson.lessonId]))
      setActiveTopic(prev => ({
        ...prev,
        progress: res.data.progressPct,
        status: res.data.status,
      }))
      await refreshTopics()
      await refreshDashboard()
    } catch (err) {
      console.error('Failed to record lesson:', err)
    }

    goNextLesson()
  }

  const goNextLesson = () => {
    const idx = lessons.findIndex(l => l.lessonId === activeLesson.lessonId)
    if (idx < lessons.length - 1) {
      openLesson(lessons[idx + 1])
    } else {
      setView('detail')
      setActiveLesson(null)
    }
  }

  const backToList = () => {
    setView('list')
    setActiveTopic(null)
    setLessons([])
    setDoneInSession(new Set())
    globalThis.scrollTo(0, 0)
  }

  const backToDetail = () => {
    setView('detail')
    setActiveLesson(null)
    globalThis.scrollTo(0, 0)
  }

  const currentLessonIndex = activeLesson
    ? lessons.findIndex(l => l.lessonId === activeLesson.lessonId)
    : -1
  const alreadyDone = activeLesson ? doneInSession.has(activeLesson.lessonId) : false

  // ════════════════════════════════════════════
  //  VIEW: LIST
  // ════════════════════════════════════════════
  if (view === 'list') {
    if (loading) {
      return (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '60vh', color: 'var(--text-secondary)' }}>
          Loading topics…
        </div>
      )
    }

    return (
      <div className={styles.topicsPage}>
        <div className={styles.header}>
          <div className={styles.headerLeft}>
            <h1 className={styles.pageTitle}>📚 {t('nav.topics')}</h1>
            <p className={styles.pageSubtitle}>{filtered.length} topics available</p>
          </div>
          <div className={styles.searchWrapper}>
            <MdSearch className={styles.searchIcon} />
            <input
              type="text"
              className={styles.searchInput}
              placeholder="Search topics..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        <div className={styles.filters}>
          {filters.map((f) => (
            <button
              key={f.id}
              className={`${styles.filterBtn} ${activeFilter === f.id ? styles.filterActive : ''}`}
              onClick={() => setActiveFilter(f.id)}
            >
              {f.label}
            </button>
          ))}
        </div>

        <div className={styles.topicsGrid}>
          {filtered.map((topic) => (
            <div className={styles.topicCard} key={topic.id} onClick={() => openTopic(topic)} style={{ cursor: 'pointer' }}>
              <div className={styles.cardTop}>
                <span className={styles.topicIcon}>{topic.icon}</span>
                <span className={`${styles.badge} ${styles[topic.category]}`}>
                  {topic.category}
                </span>
              </div>
              <h3 className={styles.topicTitle}>{topic.title}</h3>
              <p className={styles.topicDesc}>{topic.desc}</p>
              <div className={styles.topicMeta}>
                <span>⏱ {topic.duration}</span>
                <span>📖 {topic.lessons} lessons</span>
              </div>
              <div className={styles.progressRow}>
                <div className={styles.progressTrack}>
                  <div className={styles.progressFill} style={{ width: `${topic.progress}%` }} />
                </div>
                <span className={styles.progressPct}>{topic.progress}%</span>
              </div>
              <button className={styles.startBtn}>
                {topic.progress === 0 ? '🚀 Start Learning' : topic.progress === 100 ? '✅ Completed' : '▶ Continue'}
              </button>
            </div>
          ))}
        </div>
      </div>
    )
  }

  // ════════════════════════════════════════════
  //  VIEW: DETAIL (lesson list)
  // ════════════════════════════════════════════
  if (view === 'detail' && activeTopic) {
    return (
      <div className={styles.topicsPage}>
        <div className={styles.detailHeader}>
          <button className={styles.backBtn} onClick={backToList}>
            <MdArrowBack size={18} /> Back to Topics
          </button>
        </div>

        <div className={styles.detailHero}>
          <span className={styles.detailIcon}>{activeTopic.icon}</span>
          <div className={styles.detailMeta}>
            <span className={`${styles.badge} ${styles[activeTopic.category]}`}>{activeTopic.category}</span>
            <h1 className={styles.detailTitle}>{activeTopic.title}</h1>
            <p className={styles.detailDesc}>{activeTopic.desc}</p>
            <div className={styles.detailStats}>
              <span><MdAccessTime size={14} /> {activeTopic.duration}</span>
              <span><MdMenuBook size={14} /> {lessons.length} lessons</span>
              <span>📊 {activeTopic.progress}% complete</span>
            </div>
            <div className={styles.detailProgressRow}>
              <div className={styles.detailProgressTrack}>
                <div
                  className={styles.detailProgressFill}
                  style={{ width: `${activeTopic.progress}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        <div className={styles.lessonList}>
          <h2 className={styles.lessonListTitle}>Lessons</h2>

          {lessonsLoading ? (
            <div className={styles.lessonLoading}>Loading lessons…</div>
          ) : lessons.length === 0 ? (
            <div className={styles.lessonLoading}>No lessons available yet.</div>
          ) : (
            lessons.map((lesson, i) => {
              const done = doneInSession.has(lesson.lessonId)
              return (
                <div
                  key={lesson.lessonId}
                  className={`${styles.lessonRow} ${done ? styles.lessonDone : ''}`}
                  onClick={() => openLesson(lesson)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => e.key === 'Enter' && openLesson(lesson)}
                >
                  <span className={styles.lessonOrderNum}>{i + 1}</span>
                  <div className={styles.lessonRowInfo}>
                    <span className={styles.lessonRowTitle}>{lesson.title}</span>
                    {lesson.keyPoints?.length > 0 && (
                      <ul className={styles.lessonKeyPoints}>
                        {lesson.keyPoints.map((pt, idx) => (
                          <li key={idx}>{pt}</li>
                        ))}
                      </ul>
                    )}
                    <span className={styles.lessonRowMeta}>
                      <MdAccessTime size={12} /> {lesson.duration}
                      <span className={styles.lessonTypeBadge}>{lesson.type}</span>
                    </span>
                  </div>
                  <button
                    className={styles.lessonCheckBtn}
                    onClick={(e) => markLessonFromList(lesson, e)}
                    aria-label={done ? 'Completed' : 'Mark as complete'}
                    title={done ? 'Completed' : 'Click to mark complete'}
                  >
                    {done
                      ? <MdCheckCircle className={styles.lessonDoneIcon} size={22} />
                      : <MdCircle className={styles.lessonPendingIcon} size={22} />
                    }
                  </button>
                </div>
              )
            })
          )}
        </div>
      </div>
    )
  }

  // ════════════════════════════════════════════
  //  VIEW: LESSON READER
  // ════════════════════════════════════════════
  if (view === 'lesson' && activeLesson) {
    return (
      <div className={styles.topicsPage}>
        <div className={styles.lessonReaderNav}>
          <button className={styles.backBtn} onClick={backToDetail}>
            <MdArrowBack size={18} /> {activeTopic.title}
          </button>
          <span className={styles.lessonNavCounter}>
            {currentLessonIndex + 1} / {lessons.length}
          </span>
        </div>

        <div className={styles.lessonProgressTrack}>
          <div
            className={styles.lessonProgressFill}
            style={{ width: `${((currentLessonIndex + 1) / lessons.length) * 100}%` }}
          />
        </div>

        <div className={styles.lessonReader}>
          <div className={styles.lessonReaderHeader}>
            <div className={styles.lessonReaderMeta}>
              <span className={styles.lessonTypeBadge}>{activeLesson.type}</span>
              <span className={styles.lessonDurationBadge}><MdAccessTime size={13} /> {activeLesson.duration}</span>
            </div>
            <h1 className={styles.lessonReaderTitle}>{activeLesson.title}</h1>
          </div>

          <div className={styles.lessonContent}>
            <ReactMarkdown remarkPlugins={[remarkGfm]}>
              {activeLesson.content}
            </ReactMarkdown>
          </div>

          <div className={styles.lessonActions}>
            {currentLessonIndex > 0 && (
              <button
                className={styles.lessonPrevBtn}
                onClick={() => openLesson(lessons[currentLessonIndex - 1])}
              >
                ← Previous
              </button>
            )}
            <button
              className={styles.lessonCompleteBtn}
              onClick={markComplete}
            >
              {alreadyDone
                ? currentLessonIndex < lessons.length - 1 ? 'Next Lesson →' : '← Back to Topic'
                : currentLessonIndex < lessons.length - 1 ? '✅ Mark Complete & Continue →' : '✅ Complete Topic'
              }
            </button>
          </div>
        </div>
      </div>
    )
  }

  return null
}

export default Topics
