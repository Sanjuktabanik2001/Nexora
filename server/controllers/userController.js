import User from '../models/User.js'

export async function getMe(req, res) {
  const auth0Id = req.auth.payload.sub
  const { email, name, picture } = req.auth.payload

  let user = await User.findOne({ auth0Id })

  if (!user) {
    user = await User.create({
      auth0Id,
      email: email || '',
      name: name || email?.split('@')[0] || 'Learner',
      picture: picture || '',
    })
  } else if (email && !user.email) {
    user.email = email
    await user.save()
  }

  res.json(user)
}

export async function updateMe(req, res) {
  const auth0Id = req.auth.payload.sub
  const { name, bio, email, picture } = req.body

  const updates = {}
  if (name    !== undefined) updates.name    = name
  if (bio     !== undefined) updates.bio     = bio
  if (email   !== undefined) updates.email   = email
  if (picture !== undefined) updates.picture = picture

  const user = await User.findOneAndUpdate(
    { auth0Id },
    { $set: updates },
    { new: true }
  )

  if (!user) return res.status(404).json({ error: 'User not found' })

  res.json(user)
}
