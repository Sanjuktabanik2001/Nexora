import DocumentContent from '../models/DocumentContent.js'

export async function getDocuments(req, res) {
  const documents = await DocumentContent.find({ isPublished: true })
    .select('-__v')
    .sort({ documentId: 1 })
    .lean()
  res.json(documents.map(({ sections, ...rest }) => ({ ...rest, sectionCount: sections.length })))
}

export async function getDocument(req, res) {
  const document = await DocumentContent.findOne({ documentId: Number(req.params.id), isPublished: true })
    .select('-__v')
  if (!document) return res.status(404).json({ error: 'Document not found' })
  res.json(document)
}
