import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import Sidebar from '../../components/Sidebar/Sidebar'
import Topbar  from '../../components/Topbar/Topbar'
import styles  from './Dashboard.module.scss'
import Topics from '../Topics/Topics'
import Quizzes from '../Quizzes/Quizzes'
import FlashCards from '../FlashCards/FlashCard'
import Documents from '../Documents/Documents'
import Profile from '../Profile/Profile'
import { useAppContext } from '../../context/AppContext'

const CATEGORY_COLORS = {
  mongodb: '#28c76f',
  express: '#ff9f43',
  react:   '#6c63ff',
  node:    '#00cfe8',
}

const QUICK_CARDS = [
  { icon: '📚', title: 'Topics',      desc: 'Browse all MERN topics',       footer: '9 topics',    path: '/dashboard/topics' },
  { icon: '🧩', title: 'Quizzes',     desc: 'Test your knowledge',           footer: '5 quizzes',   path: '/dashboard/quizzes' },
  { icon: '🃏', title: 'Flashcards',  desc: 'Review key concepts',           footer: '4 decks',     path: '/dashboard/flashcards' },
  { icon: '📄', title: 'Documents',   desc: 'Reference guides & cheatsheets',footer: '5 docs',      path: '/dashboard/documents' },
  { icon: '👤', title: 'Profile',     desc: 'View your progress & stats',    footer: 'Your account',path: '/dashboard/profile' },
  { icon: '🎯', title: 'Daily Challenge', desc: 'One quiz a day',            footer: 'Quick win',   path: '/dashboard/quizzes' },
]

function DashboardHome() {
  const { t } = useTranslation()
  const { user, dashboardStats, loading } = useAppContext()

  const stats = dashboardStats ? [
    { icon: '🔥', labelKey: 'dashboard.streak',    value: dashboardStats.stats.streak,       bg: '#fff3e0', color: '#ff9f43' },
    { icon: '✅', labelKey: 'dashboard.completed',  value: dashboardStats.stats.completed,    bg: '#e8f5e9', color: '#28c76f' },
    { icon: '📊', labelKey: 'dashboard.avgscore',   value: `${dashboardStats.stats.avgScore}%`, bg: '#ede7f6', color: '#6c63ff' },
    { icon: '⏱',  labelKey: 'dashboard.hours',      value: `${dashboardStats.stats.hoursLearned}h`, bg: '#e3f2fd', color: '#00cfe8' },
  ] : []

  const topicProgress = dashboardStats?.topicProgress ?? []
  const activity = dashboardStats?.recentActivity ?? []

  return (
    <>
      <div className={styles.welcomeBanner}>
        <div className={styles.welcomeText}>
          <h2>{t('dashboard.welcome')}, {user?.name?.split(' ')[0]} 👋</h2>
          <p>{t('dashboard.continuelearning')} — you're on a <strong>{dashboardStats?.stats.streak ?? 0}-day streak!</strong></p>
        </div>
        <div className={styles.welcomeEmoji}>🧠</div>
      </div>

      {/* Stats row */}
      <div className={styles.statsGrid}>
        {loading.dashboard ? (
          Array.from({ length: 4 }).map((_, i) => (
            <div className={styles.statCard} key={i} style={{ opacity: 0.4 }}>
              <div className={styles.statIcon} style={{ background: '#2a2d3e' }} />
              <div className={styles.statInfo}>
                <div className={styles.statValue}>—</div>
                <div className={styles.statLabel}>Loading…</div>
              </div>
            </div>
          ))
        ) : stats.map((s) => (
          <div className={styles.statCard} key={s.labelKey}>
            <div className={styles.statIcon} style={{ background: s.bg, color: s.color }}>
              {s.icon}
            </div>
            <div className={styles.statInfo}>
              <div className={styles.statValue}>{s.value}</div>
              <div className={styles.statLabel}>{t(s.labelKey)}</div>
            </div>
          </div>
        ))}
      </div>

      <div className={styles.twoCol}>

        {/* Topic progress */}
        <div className={styles.sectionCard}>
          <div className={styles.sectionHeader}>
            <span className={styles.sectionTitle}>{t('dashboard.progress')}</span>
            <Link to="/dashboard/topics" className={styles.sectionLink}>View all</Link>
          </div>
          <div className={styles.progressList}>
            {topicProgress.length === 0 ? (
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                Start a topic to see your progress here.
              </p>
            ) : topicProgress.map((tp) => (
              <div className={styles.progressItem} key={tp.category}>
                <div className={styles.progressMeta}>
                  <span className={styles.progressLabel}>{tp.category}</span>
                  <span className={styles.progressPct}>{tp.avgProgress}%</span>
                </div>
                <div className={styles.progressTrack}>
                  <div
                    className={styles.progressFill}
                    style={{ width: `${tp.avgProgress}%`, background: CATEGORY_COLORS[tp.category] || '#6c63ff' }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent activity */}
        <div className={styles.sectionCard}>
          <div className={styles.sectionHeader}>
            <span className={styles.sectionTitle}>Recent Activity</span>
          </div>
          <div className={styles.activityList}>
            {activity.length === 0 ? (
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                No activity yet. Complete a quiz or review flashcards to get started!
              </p>
            ) : activity.map((a, i) => (
              <div className={styles.activityItem} key={i}>
                <div className={styles.activityDot} style={{ background: CATEGORY_COLORS[a.color] || a.color }} />
                <span className={styles.activityText}>{a.text}</span>
                <span className={styles.activityTime}>
                  {new Date(a.time).toLocaleDateString()}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Quick start grid */}
      <div className={styles.sectionCard} style={{ marginBottom: '1.5rem' }}>
        <div className={styles.sectionHeader}>
          <span className={styles.sectionTitle}>Quick Start</span>
        </div>
        <div className={styles.quickGrid}>
          {QUICK_CARDS.map((card) => (
            <Link to={card.path} className={styles.quickCard} key={card.title}>
              <span className={styles.quickIcon}>{card.icon}</span>
              <div className={styles.quickTitle}>{card.title}</div>
              <div className={styles.quickDesc}>{card.desc}</div>
              <div className={styles.quickFooter}>{card.footer}</div>
            </Link>
          ))}
        </div>
      </div>
    </>
  )
}

const SECTIONS = {
  topics:     <Topics />,
  quizzes:    <Quizzes />,
  flashcards: <FlashCards />,
  documents:  <Documents />,
  profile:    <Profile />,
}

function Dashboard({ section }) {
  const location = useLocation()
  const [collapsed,  setCollapsed]  = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)

  const content = section ? SECTIONS[section] : <DashboardHome />

  return (
    <div className={styles.layout}>

      <Sidebar
        collapsed={collapsed}
        onToggleCollapse={() => setCollapsed((c) => !c)}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />

      <div className={`${styles.main} ${collapsed ? styles.collapsed : ''}`}>
        <Topbar
          collapsed={collapsed}
          onOpenMobile={() => setMobileOpen(true)}
          currentPath={location.pathname}
        />

        <main className={styles.content}>
          {content}
        </main>
      </div>

    </div>
  )
}

export default Dashboard
