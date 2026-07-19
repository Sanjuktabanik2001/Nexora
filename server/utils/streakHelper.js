function toMidnightUTC(date) {
  const d = new Date(date)
  d.setUTCHours(0, 0, 0, 0)
  return d
}

export async function updateStreak(user) {
  const today = toMidnightUTC(new Date())

  if (!user.lastActiveDate) {
    user.currentStreak = 1
    user.longestStreak = Math.max(user.longestStreak, 1)
  } else {
    const last = toMidnightUTC(user.lastActiveDate)
    const diffDays = Math.round((today - last) / (1000 * 60 * 60 * 24))

    if (diffDays === 0) {
      return // already active today, no change
    } else if (diffDays === 1) {
      user.currentStreak += 1
      user.longestStreak = Math.max(user.longestStreak, user.currentStreak)
    } else {
      user.currentStreak = 1
    }
  }

  user.lastActiveDate = today
  await user.save()
}
