import { useState, useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { MdEdit, MdSave, MdClose, MdPerson, MdEmail, MdCalendarToday } from 'react-icons/md'
import { useAppContext } from '../../context/AppContext'
import topicsData from '../../data/topics.json'
import styles from './Profile.module.scss'

function Profile() {
  const { t } = useTranslation()
  const { user, topicProgress, updateUserProfile, loadUser } = useAppContext()

  useEffect(() => { loadUser() }, [])

  const [editing, setEditing] = useState(false)
  const [saving, setSaving] = useState(false)
  const [tempData, setTempData] = useState({ name: '', email: '', bio: '' })

  const handleEdit = () => {
    setTempData({
      name:  user?.name  || '',
      email: user?.email || '',
      bio:   user?.bio   || '',
    })
    setEditing(true)
  }

  const handleSave = async () => {
    setSaving(true)
    try {
      await updateUserProfile({ name: tempData.name, bio: tempData.bio })
      setEditing(false)
    } finally {
      setSaving(false)
    }
  }

  const handleCancel = () => setEditing(false)

  const initials = user?.name
    ? user.name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2)
    : '?'

  // Build a lookup map of topicProgress by topicId for the merged list
  const progressMap = Object.fromEntries(
    (topicProgress || []).map((tp) => [tp.topicId, tp])
  )

  const stats = [
    { icon: '🔥', label: 'Day Streak',     value: user?.currentStreak     ?? 0 },
    { icon: '✅', label: 'Topics Done',    value: user?.totalTopicsDone   ?? 0 },
    { icon: '🧩', label: 'Quizzes Taken',  value: user?.totalQuizzesTaken ?? 0 },
    { icon: '🃏', label: 'Cards Reviewed', value: user?.totalCardsReviewed ?? 0 },
    { icon: '📄', label: 'Docs Read',      value: user?.totalDocsRead     ?? 0 },
    { icon: '📊', label: 'Avg Quiz Score', value: `${user?.avgQuizScore ?? 0}%` },
  ]

  const achievements = [
    { icon: '🏆', label: 'First Quiz',    desc: 'Completed your first quiz',     earned: (user?.totalQuizzesTaken ?? 0) >= 1 },
    { icon: '🔥', label: 'Week Streak',   desc: '7 days in a row',               earned: (user?.currentStreak ?? 0) >= 7 },
    { icon: '⚛️', label: 'React Master',  desc: 'Completed all React topics',    earned: (user?.totalTopicsDone ?? 0) >= 3 },
    { icon: '🍃', label: 'MongoDB Pro',   desc: 'Scored 100% on MongoDB quiz',   earned: user?.mongodbPerfect === true },
    { icon: '🎯', label: 'Perfect Score', desc: 'Got 100% on any quiz',          earned: (user?.bestQuizScore ?? 0) >= 100 },
    { icon: '🃏', label: 'Card Shark',    desc: 'Reviewed 100 flashcards',       earned: (user?.totalCardsReviewed ?? 0) >= 100 },
  ]

  const memberSince = user?.createdAt
    ? new Date(user.createdAt).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
    : '—'

  return (
    <div className={styles.profilePage}>

      <div className={styles.topRow}>

        <div className={styles.avatarCard}>
          <div className={styles.avatarCircle}>{initials}</div>

          {!editing ? (
            <>
              <h2 className={styles.userName}>{user?.name}</h2>
              <p className={styles.userEmail}>{user?.email}</p>
              <p className={styles.userBio}>{user?.bio || 'Learning MERN Stack one step at a time 🚀'}</p>
              <div className={styles.joinDate}>
                <MdCalendarToday size={13} />
                Member since {memberSince}
              </div>
              <button className={styles.editBtn} onClick={handleEdit}>
                <MdEdit size={16} /> Edit Profile
              </button>
            </>
          ) : (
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
                  <MdEmail size={14} /> Email (read-only)
                </label>
                <input
                  className={styles.input}
                  type="email"
                  value={user?.email || ''}
                  disabled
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
                <button className={styles.saveBtn} onClick={handleSave} disabled={saving}>
                  <MdSave size={16} /> {saving ? 'Saving…' : 'Save'}
                </button>
                <button className={styles.cancelBtn} onClick={handleCancel} disabled={saving}>
                  <MdClose size={16} /> Cancel
                </button>
              </div>
            </div>
          )}
        </div>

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

      {/* Topic Progress — merged static metadata + live progress */}
      <div className={styles.sectionCard}>
        <h3 className={styles.sectionTitle}>Topic Progress</h3>
        <div className={styles.progressList}>
          {topicsData.map((topic) => {
            const pct = progressMap[topic.id]?.progressPct ?? 0
            return (
              <div className={styles.progressItem} key={topic.id}>
                <div className={styles.progressMeta}>
                  <span className={styles.progressLabel}>
                    {topic.icon} {topic.title}
                  </span>
                  <span className={styles.progressPct}>{pct}%</span>
                </div>
                <div className={styles.progressTrack}>
                  <div
                    className={styles.progressFill}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Achievements */}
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
