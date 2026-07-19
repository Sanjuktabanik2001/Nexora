import { Link, useLocation } from 'react-router-dom'
import { useAuth0 } from '@auth0/auth0-react'
import { useTranslation } from 'react-i18next'
import {
  MdDashboard, MdMenuBook, MdQuiz, MdStyle,
  MdDescription, MdPerson, MdLogout, MdChevronLeft, MdChevronRight
} from 'react-icons/md'
import { useAppContext } from '../../context/AppContext'
import styles from './Sidebar.module.scss'

const NAV_ITEMS = [
  { label: 'nav.dashboard',  icon: MdDashboard,  path: '/dashboard' },
  { label: 'nav.topics',     icon: MdMenuBook,   path: '/dashboard/topics',     badge: '9' },
  { label: 'nav.quizzes',    icon: MdQuiz,       path: '/dashboard/quizzes',    badge: '5' },
  { label: 'nav.flashcards', icon: MdStyle,      path: '/dashboard/flashcards' },
  { label: 'nav.documents',  icon: MdDescription,path: '/dashboard/documents' },
]

function Sidebar({ collapsed, onToggleCollapse, mobileOpen, onCloseMobile }) {
  const { t } = useTranslation()
  const location = useLocation()
  const { logout } = useAuth0()
  const { user, resetContext } = useAppContext()

  const initials = user?.name
    ? user.name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2)
    : '?'

  const handleLogout = () => {
    resetContext()
    logout({ logoutParams: { returnTo: globalThis.location.origin } })
  }

  const sidebarClass = [
    styles.sidebar,
    collapsed   ? styles.collapsed  : '',
    mobileOpen  ? styles.mobileOpen : '',
  ].join(' ')

  return (
    <>
      {mobileOpen && <div className={styles.overlay} onClick={onCloseMobile} />}

      <aside className={sidebarClass}>

        <div className={styles.brand}>
          <div className={styles.brandLeft}>
            <div className={styles.brandIcon}>🧠</div>
            <span className={styles.brandName}>{t('app.name')}</span>
          </div>
          <button
            className={styles.collapseBtn}
            onClick={onToggleCollapse}
            aria-label="Toggle sidebar"
          >
            {collapsed ? <MdChevronRight size={20} /> : <MdChevronLeft size={20} />}
          </button>
        </div>

        <nav className={styles.nav}>
          <span className={styles.sectionTitle}>Menu</span>

          {NAV_ITEMS.map((item) => {
            const Icon = item.icon
            const isActive = item.path === '/dashboard'
              ? location.pathname === '/dashboard'
              : location.pathname.startsWith(item.path)

            return (
              <Link
                key={item.path}
                to={item.path}
                className={`${styles.navItem} ${isActive ? styles.active : ''}`}
                onClick={onCloseMobile}
              >
                <Icon className={styles.navIcon} />
                <span className={styles.navLabel}>{t(item.label)}</span>
                {item.badge && !collapsed && (
                  <span className={styles.navBadge}>{item.badge}</span>
                )}
              </Link>
            )
          })}

          <span className={styles.sectionTitle}>Account</span>

          <Link
            to="/dashboard/profile"
            className={`${styles.navItem} ${location.pathname === '/dashboard/profile' ? styles.active : ''}`}
            onClick={onCloseMobile}
          >
            <MdPerson className={styles.navIcon} />
            <span className={styles.navLabel}>{t('nav.profile')}</span>
          </Link>
        </nav>

        <div className={styles.sidebarBottom}>
          <div className={styles.userInfo}>
            <div className={styles.avatar}>{initials}</div>
            <div>
              <div className={styles.userName}>{user?.name}</div>
              <div className={styles.userEmail}>{user?.email}</div>
            </div>
          </div>

          <button className={styles.logoutBtn} onClick={handleLogout}>
            <MdLogout size={18} />
            <span className={styles.logoutLabel}>{t('nav.logout')}</span>
          </button>
        </div>

      </aside>
    </>
  )
}

export default Sidebar
