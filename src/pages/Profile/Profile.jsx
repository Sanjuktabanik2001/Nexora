import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { MdEdit, MdSave, MdClose, MdPerson, MdEmail, MdCalendarToday } from 'react-icons/md'
import topicsData from '../../data/topics.json'
import styles from './Profile.module.scss'

function Profile() {
  const { t } = useTranslation()

  // Load user from localStorage — this is what was saved on login/register
  const savedUser = JSON.parse(localStorage.getItem('user') || '{}')

  // Whether the form fields are editable
  const [editing, setEditing] = useState(false)

  // Form state — pre-populated from localStorage
  const [formData, setFormData] = useState({
    name:  savedUser.name  || '',
    email: savedUser.email || '',
    bio:   savedUser.bio   || 'Learning MERN Stack one step at a time 🚀',
  })

  // Temp copy while editing — so Cancel discards changes
  const [tempData, setTempData] = useState({ ...formData })

  const handleEdit = () => {
    setTempData({ ...formData })  // snapshot current values
    setEditing(true)
  }

  const handleSave = () => {
    setFormData({ ...tempData })
    // Persist to localStorage so name shows in Sidebar/Topbar too
    localStorage.setItem('user', JSON.stringify({
      ...savedUser,
      name:  tempData.name,
      email: tempData.email,
      bio:   tempData.bio,
    }))
    setEditing(false)
  }

  const handleCancel = () => {
    setTempData({ ...formData })  // discard changes
    setEditing(false)
  }

  // Build initials for avatar
  const initials = formData.name
    ? formData.name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2)
    : '?'

  // Stats (will come from backend later)
  const stats = [
    { icon: '🔥', label: 'Day Streak',     value: '7'   },
    { icon: '✅', label: 'Topics Done',    value: '4'   },
    { icon: '🧩', label: 'Quizzes Taken',  value: '12'  },
    { icon: '🃏', label: 'Cards Reviewed', value: '48'  },
    { icon: '📄', label: 'Docs Read',      value: '5'   },
    { icon: '📊', label: 'Avg Quiz Score', value: '82%' },
  ]

  // Achievements
  const achievements = [
    { icon: '🏆', label: 'First Quiz',       desc: 'Completed your first quiz',          earned: true  },
    { icon: '🔥', label: 'Week Streak',      desc: '7 days in a row',                    earned: true  },
    { icon: '⚛️', label: 'React Master',     desc: 'Completed all React topics',         earned: true  },
    { icon: '🍃', label: 'MongoDB Pro',      desc: 'Scored 100% on MongoDB quiz',        earned: false },
    { icon: '🎯', label: 'Perfect Score',    desc: 'Got 5/5 on any quiz',                earned: false },
    { icon: '🃏', label: 'Card Shark',       desc: 'Reviewed 100 flashcards',            earned: false },
  ]

  return (
    <div className={styles.profilePage}>

      {/* ── Top: Avatar card + Stats ── */}
      <div className={styles.topRow}>

        {/* Avatar + user info card */}
        <div className={styles.avatarCard}>
          <div className={styles.avatarCircle}>{initials}</div>

          {!editing ? (
            <>
              <h2 className={styles.userName}>{formData.name}</h2>
              <p className={styles.userEmail}>{formData.email}</p>
              <p className={styles.userBio}>{formData.bio}</p>
              <div className={styles.joinDate}>
                <MdCalendarToday size={13} />
                Member since May 2026
              </div>
              <button className={styles.editBtn} onClick={handleEdit}>
                <MdEdit size={16} /> Edit Profile
              </button>
            </>
          ) : (
            /* Edit form */
            <div className={styles.editForm}>
              <div className={styles.field}>
                <label className={styles.label}>
                  <MdPerson size={14} /> Full Name
                </label>
                <input
                  className={styles.input}
                  value={tempData.name}
                  onChange={(e) => setTempData((p) => ({ ...p, name: e.target.value }))}
                />
              </div>
              <div className={styles.field}>
                <label className={styles.label}>
                  <MdEmail size={14} /> Email
                </label>
                <input
                  className={styles.input}
                  type="email"
                  value={tempData.email}
                  onChange={(e) => setTempData((p) => ({ ...p, email: e.target.value }))}
                />
              </div>
              <div className={styles.field}>
                <label className={styles.label}>Bio</label>
                <textarea
                  className={styles.textarea}
                  rows={3}
                  value={tempData.bio}
                  onChange={(e) => setTempData((p) => ({ ...p, bio: e.target.value }))}
                />
              </div>
              <div className={styles.editActions}>
                <button className={styles.saveBtn} onClick={handleSave}>
                  <MdSave size={16} /> Save
                </button>
                <button className={styles.cancelBtn} onClick={handleCancel}>
                  <MdClose size={16} /> Cancel
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Stats grid */}
        <div className={styles.statsSection}>
          <h3 className={styles.sectionTitle}>Learning Stats</h3>
          <div className={styles.statsGrid}>
            {stats.map((s) => (
              <div className={styles.statCard} key={s.label}>
                <span className={styles.statIcon}>{s.icon}</span>
                <span className={styles.statValue}>{s.value}</span>
                <span className={styles.statLabel}>{s.label}</span>
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* ── Topic Progress ── */}
      <div className={styles.sectionCard}>
        <h3 className={styles.sectionTitle}>Topic Progress</h3>
        <div className={styles.progressList}>
          {topicsData.map((topic) => (
            <div className={styles.progressItem} key={topic.id}>
              <div className={styles.progressMeta}>
                <span className={styles.progressLabel}>
                  {topic.icon} {topic.title}
                </span>
                <span className={styles.progressPct}>{topic.progress}%</span>
              </div>
              <div className={styles.progressTrack}>
                <div
                  className={styles.progressFill}
                  style={{ width: `${topic.progress}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ── Achievements ── */}
      <div className={styles.sectionCard}>
        <h3 className={styles.sectionTitle}>
          Achievements
          <span className={styles.achievementCount}>
            {achievements.filter((a) => a.earned).length} / {achievements.length} earned
          </span>
        </h3>
        <div className={styles.achievementsGrid}>
          {achievements.map((a) => (
            <div
              key={a.label}
              className={`${styles.achievementCard} ${!a.earned ? styles.locked : ''}`}
            >
              <span className={styles.achievementIcon}>{a.icon}</span>
              <div className={styles.achievementInfo}>
                <span className={styles.achievementLabel}>{a.label}</span>
                <span className={styles.achievementDesc}>{a.desc}</span>
              </div>
              {!a.earned && <span className={styles.lockIcon}>🔒</span>}
            </div>
          ))}
        </div>
      </div>

    </div>
  )
}

export default Profile