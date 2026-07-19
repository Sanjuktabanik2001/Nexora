import { useState, useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { MdSearch, MdArrowBack, MdAccessTime, MdMenuBook } from 'react-icons/md'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { useAppContext } from '../../context/AppContext'
import styles from './Documents.module.scss'

function Documents() {
  const { t } = useTranslation()
  const { reads, authAxios, loadReads, refreshDashboard } = useAppContext()

  const [documents, setDocuments] = useState([])
  const [loading, setLoading] = useState(true)
  const [view, setView] = useState('list')
  const [activeDoc, setActiveDoc] = useState(null)
  const [search, setSearch] = useState('')
  const [activeFilter, setActiveFilter] = useState('all')

  useEffect(() => {
    authAxios('get', '/documents')
      .then(res => setDocuments(res.data.map(d => ({ ...d, id: d.documentId }))))
      .catch(err => console.error('Failed to load documents:', err))
      .finally(() => setLoading(false))
    loadReads()
  }, [])

  const filters = [
    { id: 'all',      label: 'All' },
    { id: 'mongodb',  label: 'MongoDB' },
    { id: 'express',  label: 'Express.js' },
    { id: 'react',    label: 'React' },
    { id: 'node',     label: 'Node.js' },
    { id: 'mern',     label: 'MERN' },
  ]

  const filtered = documents.filter((doc) => {
    const matchesFilter = activeFilter === 'all' || doc.category === activeFilter
    const matchesSearch = doc.title.toLowerCase().includes(search.toLowerCase()) ||
                          doc.desc.toLowerCase().includes(search.toLowerCase())
    return matchesFilter && matchesSearch
  })

  const readIds = new Set((reads || []).map((r) => r.documentId))

  const openDoc = async (doc) => {
    const res = await authAxios('get', `/documents/${doc.id}`)
    const fullDoc = { ...res.data, id: res.data.documentId }
    setActiveDoc(fullDoc)
    setView('read')
    globalThis.scrollTo(0, 0)

    authAxios('post', `/documents/${doc.id}/read`, {
      documentTitle: doc.title,
      documentCategory: doc.category,
    })
      .then(() => { loadReads(); refreshDashboard() })
      .catch((err) => console.error('Failed to record document read:', err))
  }

  const closeDoc = () => {
    setView('list')
    setActiveDoc(null)
  }

  return (
    <div className={styles.documentsPage}>

      {/* ── VIEW 1: Document list ── */}
      {view === 'list' && (
        <>
          <div className={styles.header}>
            <div className={styles.headerLeft}>
              <h1 className={styles.pageTitle}>📄 {t('nav.documents')}</h1>
              <p className={styles.pageSubtitle}>{filtered.length} documents available</p>
            </div>
            <div className={styles.searchWrapper}>
              <MdSearch className={styles.searchIcon} />
              <input
                type="text"
                className={styles.searchInput}
                placeholder="Search documents..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>

          <div className={styles.filters}>
            {filters.map((f) => (
              <button
                key={f.id}
                className={`${styles.filterBtn} ${activeFilter === f.id ? styles.filterActive : ''}`}
                onClick={() => setActiveFilter(f.id)}
              >
                {f.label}
              </button>
            ))}
          </div>

          {loading ? (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '40vh', color: 'var(--text-secondary)' }}>
              Loading documents…
            </div>
          ) : (
            <div className={styles.docsGrid}>
              {filtered.map((doc) => (
                <div
                  className={styles.docCard}
                  key={doc.id}
                  onClick={() => openDoc(doc)}
                >
                  <div className={styles.docCardTop}>
                    <span className={styles.docIcon}>{doc.icon}</span>
                    <div className={styles.docBadges}>
                      <span className={`${styles.badge} ${styles[doc.category]}`}>
                        {doc.category}
                      </span>
                      <span className={styles.typeBadge}>{doc.type}</span>
                      {readIds.has(doc.id) && (
                        <span className={styles.readBadge}>✓ Read</span>
                      )}
                    </div>
                  </div>

                  <h3 className={styles.docTitle}>{doc.title}</h3>
                  <p className={styles.docDesc}>{doc.desc}</p>

                  <div className={styles.docFooter}>
                    <span className={styles.docMeta}>
                      <MdAccessTime size={13} /> {doc.readTime}
                    </span>
                    <span className={styles.docMeta}>
                      <MdMenuBook size={13} /> {doc.sectionCount} sections
                    </span>
                    <span className={styles.readLink}>
                      {readIds.has(doc.id) ? 'Read again →' : 'Read →'}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {/* ── VIEW 2: Reading view ── */}
      {view === 'read' && activeDoc && (
        <div className={styles.readView}>

          <div className={styles.readHeader}>
            <button className={styles.backBtn} onClick={closeDoc}>
              <MdArrowBack size={18} /> Back to Documents
            </button>
          </div>

          <div className={styles.readCard}>
            <div className={styles.readTitleBlock}>
              <div className={styles.readIconRow}>
                <span className={styles.readIcon}>{activeDoc.icon}</span>
                <div>
                  <div className={styles.readBadges}>
                    <span className={`${styles.badge} ${styles[activeDoc.category]}`}>
                      {activeDoc.category}
                    </span>
                    <span className={styles.typeBadge}>{activeDoc.type}</span>
                  </div>
                  <div className={styles.readMeta}>
                    <span><MdAccessTime size={13} /> {activeDoc.readTime}</span>
                    <span><MdMenuBook size={13} /> {activeDoc.sections.length} sections</span>
                  </div>
                </div>
              </div>
              <h1 className={styles.readTitle}>{activeDoc.title}</h1>
              <p className={styles.readDesc}>{activeDoc.desc}</p>
            </div>

            <div className={styles.sections}>
              {activeDoc.sections.map((section, i) => (
                <div className={styles.section} key={section.heading ?? i}>
                  <h2 className={styles.sectionHeading}>
                    <span className={styles.sectionNum}>{i + 1}</span>
                    {section.heading}
                  </h2>
                  <div className={styles.markdownContent}>
                    <ReactMarkdown remarkPlugins={[remarkGfm]}>
                      {section.content}
                    </ReactMarkdown>
                  </div>
                </div>
              ))}
            </div>

            <div className={styles.readFooter}>
              <button className={styles.backBtn} onClick={closeDoc}>
                <MdArrowBack size={18} /> Back to Documents
              </button>
            </div>
          </div>

        </div>
      )}

    </div>
  )
}

export default Documents
