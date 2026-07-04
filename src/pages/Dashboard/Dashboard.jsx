import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import Sidebar from '../../components/Sidebar/Sidebar'
import Topbar  from '../../components/Topbar/Topbar'
import styles  from './Dashboard.module.scss'
import Topics from '../Topics/Topics'
import Quizzes from '../Quizzes/Quizzes'
import dashboardData from '../../data/dashboard.json'
import FlashCards from '../FlashCards/FlashCard'
import Documents from '../Documents/Documents'
import Profile from '../Profile/Profile'
// ─────────────────────────────────────────────────────────────
// Dashboard Home — shown at /dashboard
// ─────────────────────────────────────────────────────────────
function DashboardHome() {
  const { t } = useTranslation()
  const user  = JSON.parse(localStorage.getItem('user') || '{}')

  const { stats, topicProgress, quickCards, activity } = dashboardData

  return (
    <>
      {/* Welcome banner */}
      <div className={styles.welcomeBanner}>
        <div className={styles.welcomeText}>
          <h2>{t('dashboard.welcome')}, {user.name?.split(' ')[0]} 👋</h2>
          <p>{t('dashboard.continuelearning')} — you're on a <strong>7-day streak!</strong></p>
        </div>
        <div className={styles.welcomeEmoji}>🧠</div>
      </div>

      {/* Stats row */}
      <div className={styles.statsGrid}>
        {stats.map((s) => (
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

      {/* Progress + Activity */}
      <div className={styles.twoCol}>

        {/* Topic progress */}
        <div className={styles.sectionCard}>
          <div className={styles.sectionHeader}>
            <span className={styles.sectionTitle}>{t('dashboard.progress')}</span>
            <Link to="/dashboard/topics" className={styles.sectionLink}>View all</Link>
          </div>
          <div className={styles.progressList}>
            {topicProgress.map((tp) => (
              <div className={styles.progressItem} key={tp.label}>
                <div className={styles.progressMeta}>
                  <span className={styles.progressLabel}>{tp.label}</span>
                  <span className={styles.progressPct}>{tp.pct}%</span>
                </div>
                <div className={styles.progressTrack}>
                  <div
                    className={styles.progressFill}
                    style={{ width: `${tp.pct}%`, background: tp.color }}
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
            {activity.map((a, i) => (
              <div className={styles.activityItem} key={i}>
                <div className={styles.activityDot} style={{ background: a.color }} />
                <span className={styles.activityText}>{a.text}</span>
                <span className={styles.activityTime}>{a.time}</span>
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
          {quickCards.map((card) => (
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

// ─────────────────────────────────────────────────────────────
// Stub sections — will be built out in future steps
// ─────────────────────────────────────────────────────────────
function ComingSoon({ icon, title, sub }) {
  return (
    <div className={styles.comingSoon}>
      <div className={styles.comingSoonIcon}>{icon}</div>
      <div className={styles.comingSoonTitle}>{title}</div>
      <div className={styles.comingSoonSub}>{sub}</div>
    </div>
  )
}

// Maps section prop → which content to render
const SECTIONS = {
  topics:     <Topics />,
  quizzes:    <Quizzes />,
  flashcards: <FlashCards />,
  documents:  <Documents />,
  profile:    <Profile />,
}

// ─────────────────────────────────────────────────────────────
// Dashboard — the layout shell
// ─────────────────────────────────────────────────────────────
function Dashboard({ section }) {
  const location = useLocation()

  // Sidebar state: collapsed (desktop) and mobileOpen (phone/tablet)
  const [collapsed,   setCollapsed]   = useState(false)
  const [mobileOpen,  setMobileOpen]  = useState(false)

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
