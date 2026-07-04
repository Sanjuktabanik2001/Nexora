import { useTranslation } from 'react-i18next'
import { MdMenu, MdNotifications } from 'react-icons/md'
import { useNavigate } from 'react-router-dom'
import styles from './Topbar.module.scss'

// pageTitles maps route paths → display titles
const pageTitles = {
  '/dashboard':            'Dashboard',
  '/dashboard/topics':     'Topics',
  '/dashboard/quizzes':    'Quizzes',
  '/dashboard/flashcards': 'Flashcards',
  '/dashboard/documents':  'Documents',
  '/dashboard/profile':    'Profile',
}

function Topbar({ collapsed, onOpenMobile, currentPath }) {
  const { t, i18n } = useTranslation()
  const navigate = useNavigate()

  const user     = JSON.parse(localStorage.getItem('user') || '{}')
  const initials = user.name
    ? user.name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2)
    : '?'

  const pageTitle = pageTitles[currentPath] || 'Dashboard'

  return (
    <header className={`${styles.topbar} ${collapsed ? styles.collapsed : ''}`}>

      {/* Left: hamburger (mobile) + page title */}
      <div className={styles.left}>
        <button
          className={styles.menuBtn}
          onClick={onOpenMobile}
          aria-label="Open navigation"
        >
          <MdMenu size={22} />
        </button>
        <h1 className={styles.pageTitle}>{pageTitle}</h1>
      </div>

      {/* Right: language, notifications, user */}
      <div className={styles.right}>

        {/* Language switcher */}
        <div className={styles.langSwitcher}>
          <button
            className={`${styles.langBtn} ${i18n.language === 'en' ? styles.active : ''}`}
            onClick={() => i18n.changeLanguage('en')}
          >
            🇺🇸 EN
          </button>
          <button
            className={`${styles.langBtn} ${i18n.language === 'es' ? styles.active : ''}`}
            onClick={() => i18n.changeLanguage('es')}
          >
            🇪🇸 ES
          </button>
        </div>

        {/* Notification bell with unread dot */}
        <button className={styles.notifBtn} aria-label="Notifications">
          <MdNotifications size={22} />
          <span className={styles.notifDot} />
        </button>

        {/* User avatar pill — clicking goes to profile */}
        <div
          className={styles.userPill}
          onClick={() => navigate('/dashboard/profile')}
          role="button"
          tabIndex={0}
        >
          <div className={styles.avatar}>{initials}</div>
          <span className={styles.avatarName}>{user.name?.split(' ')[0]}</span>
        </div>

      </div>
    </header>
  )
}

export default Topbar
