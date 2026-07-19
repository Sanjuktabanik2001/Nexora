import TopicContent from '../models/TopicContent.js'
import LessonContent from '../models/LessonContent.js'

export async function getTopics(req, res) {
  const [topics, counts] = await Promise.all([
    TopicContent.find({ isPublished: true }).select('-__v').sort({ topicId: 1 }),
    LessonContent.aggregate([
      { $match: { isPublished: true } },
      { $group: { _id: '$topicId', count: { $sum: 1 } } },
    ]),
  ])

  const countMap = Object.fromEntries(counts.map(c => [c._id, c.count]))

  res.json(topics.map(t => ({
    ...t.toObject(),
    totalLessons: countMap[t.topicId] ?? 0,
  })))
}

export async function getTopic(req, res) {
  const topic = await TopicContent.findOne({ topicId: Number(req.params.id), isPublished: true })
    .select('-__v')
  if (!topic) return res.status(404).json({ error: 'Topic not found' })
  res.json(topic)
}
