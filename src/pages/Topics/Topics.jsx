import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { MdSearch } from 'react-icons/md'
import styles from './Topics.module.scss'
import topicsData from '../../data/topics.json'

function Topics() {
  const { t } = useTranslation()

  // Search text the user types
  const [search, setSearch] = useState('')

  // Which filter tab is active — 'all' by default
  const [activeFilter, setActiveFilter] = useState('all')

    // Filter categories
  const filters = [
    { id: 'all',      label: 'All Topics' },
    { id: 'mongodb',  label: 'MongoDB' },
    { id: 'express',  label: 'Express.js' },
    { id: 'react',    label: 'React' },
    { id: 'node',     label: 'Node.js' },
  ]

  // All topic cards data
  const topics = topicsData

  // Filter + search together
  const filtered = topics.filter((t) => {
    const matchesFilter = activeFilter === 'all' || t.category === activeFilter
    const matchesSearch = t.title.toLowerCase().includes(search.toLowerCase())
    return matchesFilter && matchesSearch
  })

  return (
    <div className={styles.topicsPage}>

      {/* ── Header ── */}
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

      {/* ── Filter tabs ── */}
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

      {/* ── Topic cards grid ── */}
      <div className={styles.topicsGrid}>
        {filtered.map((topic) => (
          <div className={styles.topicCard} key={topic.id}>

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
                <div
                  className={styles.progressFill}
                  style={{ width: `${topic.progress}%` }}
                />
              </div>
              <span className={styles.progressPct}>{topic.progress}%</span>
            </div>

            <button className={styles.startBtn}>
              {topic.progress === 0 ? '🚀 Start' : topic.progress === 100 ? '✅ Review' : '▶ Continue'}
            </button>

          </div>
        ))}
      </div>

    </div>
  )
}

export default Topics