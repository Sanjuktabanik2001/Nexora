import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import {
  MdDashboard, MdMenuBook, MdQuiz, MdStyle,
  MdDescription, MdPerson, MdLogout, MdChevronLeft, MdChevronRight
} from 'react-icons/md'
import styles from './Sidebar.module.scss'

// ── Nav items config ───────────────────────────────────────────
// Defined outside component so it doesn't re-create on every render
const NAV_ITEMS = [
  { label: 'nav.dashboard',  icon: MdDashboard,  path: '/dashboard' },
  { label: 'nav.topics',     icon: MdMenuBook,   path: '/dashboard/topics',     badge: '9' },
  { label: 'nav.quizzes',    icon: MdQuiz,       path: '/dashboard/quizzes',    badge: '5' },
  { label: 'nav.flashcards', icon: MdStyle,      path: '/dashboard/flashcards' },
  { label: 'nav.documents',  icon: MdDescription,path: '/dashboard/documents' },
]

function Sidebar({ collapsed, onToggleCollapse, mobileOpen, onCloseMobile }) {
  const { t } = useTranslation()
  const location = useLocation()  // gives us the current URL path
  const navigate  = useNavigate()

  // Get user from localStorage (set during login/register)
  const user = JSON.parse(localStorage.getItem('user') || '{}')

  // Build initials for avatar from user's name
  const initials = user.name
    ? user.name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2)
    : '?'

  const handleLogout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    navigate('/login')
  }

  // Compose class names dynamically
  const sidebarClass = [
    styles.sidebar,
    collapsed   ? styles.collapsed   : '',
    mobileOpen  ? styles.mobileOpen  : '',
  ].join(' ')

  return (
    <>
      {/* Mobile overlay — clicking it closes the sidebar */}
      {mobileOpen && <div className={styles.overlay} onClick={onCloseMobile} />}

      <aside className={sidebarClass}>

        {/* Brand + collapse toggle */}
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

        {/* Navigation */}
        <nav className={styles.nav}>
          <span className={styles.sectionTitle}>Menu</span>

          {NAV_ITEMS.map((item) => {
            const Icon = item.icon
            // exact match for dashboard home, startsWith for sub-routes
            const isActive = item.path === '/dashboard'
              ? location.pathname === '/dashboard'
              : location.pathname.startsWith(item.path)

            return (
              <Link
                key={item.path}
                to={item.path}
                className={`${styles.navItem} ${isActive ? styles.active : ''}`}
                onClick={onCloseMobile}  // close mobile sidebar on navigation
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

        {/* Bottom: user info + logout */}
        <div className={styles.sidebarBottom}>
          <div className={styles.userInfo}>
            <div className={styles.avatar}>{initials}</div>
            <div>
              <div className={styles.userName}>{user.name}</div>
              <div className={styles.userEmail}>{user.email}</div>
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
