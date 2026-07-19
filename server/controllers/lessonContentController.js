import LessonContent from '../models/LessonContent.js'

export async function getLessons(req, res) {
  const lessons = await LessonContent.find({
    topicId: Number(req.params.id),
    isPublished: true,
  })
    .select('-content -__v')
    .sort({ order: 1 })
  res.json(lessons)
}

export async function getLesson(req, res) {
  const lesson = await LessonContent.findOne({
    lessonId: Number(req.params.lessonId),
    isPublished: true,
  }).select('-__v')
  if (!lesson) return res.status(404).json({ error: 'Lesson not found' })
  res.json(lesson)
}
