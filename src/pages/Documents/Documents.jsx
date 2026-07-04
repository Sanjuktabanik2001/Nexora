import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { MdSearch, MdArrowBack, MdAccessTime, MdMenuBook } from 'react-icons/md'
import documentsData from '../../data/documents.json'
import styles from './Documents.module.scss'

function Documents() {
  const { t } = useTranslation()

  // 'list' = document cards, 'read' = reading a document
  const [view, setView] = useState('list')

  // The document currently being read
  const [activeDoc, setActiveDoc] = useState(null)

  // Search input value
  const [search, setSearch] = useState('')

  // Active category filter
  const [activeFilter, setActiveFilter] = useState('all')

  const documents = documentsData

  const filters = [
    { id: 'all',      label: 'All' },
    { id: 'mongodb',  label: 'MongoDB' },
    { id: 'express',  label: 'Express.js' },
    { id: 'react',    label: 'React' },
    { id: 'node',     label: 'Node.js' },
    { id: 'mern',     label: 'MERN' },
  ]

  // Filter + search combined — same pattern as Topics
  const filtered = documents.filter((doc) => {
    const matchesFilter = activeFilter === 'all' || doc.category === activeFilter
    const matchesSearch = doc.title.toLowerCase().includes(search.toLowerCase()) ||
                          doc.desc.toLowerCase().includes(search.toLowerCase())
    return matchesFilter && matchesSearch
  })

  const openDoc = (doc) => {
    setActiveDoc(doc)
    setView('read')
    window.scrollTo(0, 0)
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
          {/* Header */}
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

          {/* Filter tabs */}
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

          {/* Document cards */}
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
                  </div>
                </div>

                <h3 className={styles.docTitle}>{doc.title}</h3>
                <p className={styles.docDesc}>{doc.desc}</p>

                <div className={styles.docFooter}>
                  <span className={styles.docMeta}>
                    <MdAccessTime size={13} /> {doc.readTime}
                  </span>
                  <span className={styles.docMeta}>
                    <MdMenuBook size={13} /> {doc.sections.length} sections
                  </span>
                  <span className={styles.readLink}>Read →</span>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {/* ── VIEW 2: Reading view ── */}
      {view === 'read' && activeDoc && (
        <div className={styles.readView}>

          {/* Back button + title row */}
          <div className={styles.readHeader}>
            <button className={styles.backBtn} onClick={closeDoc}>
              <MdArrowBack size={18} /> Back to Documents
            </button>
          </div>

          <div className={styles.readCard}>
            {/* Document title block */}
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

            {/* Sections */}
            <div className={styles.sections}>
              {activeDoc.sections.map((section, i) => (
                <div className={styles.section} key={i}>
                  <h2 className={styles.sectionHeading}>
                    <span className={styles.sectionNum}>{i + 1}</span>
                    {section.heading}
                  </h2>
                  {/* pre preserves whitespace and newlines from JSON */}
                  <pre className={styles.sectionContent}>{section.content}</pre>
                </div>
              ))}
            </div>

            {/* Bottom nav */}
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