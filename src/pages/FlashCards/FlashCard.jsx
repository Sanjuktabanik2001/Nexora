import { useState, useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { useAppContext } from '../../context/AppContext'
import styles from './FlashCard.module.scss'

function FlashCards() {
  const { t } = useTranslation()
  const { authAxios, refreshDashboard, loadUser } = useAppContext()

  const [decks, setDecks] = useState([])
  const [loading, setLoading] = useState(true)
  const [view, setView] = useState('browse')
  const [activeDeck, setActiveDeck] = useState(null)
  const [cardIndex, setCardIndex] = useState(0)
  const [flipped, setFlipped] = useState(false)
  const [known, setKnown] = useState([])
  const [again, setAgain] = useState([])
  const [sessionSaved, setSessionSaved] = useState(false)

  useEffect(() => {
    authAxios('get', '/flashcards')
      .then(res => setDecks(res.data.map(d => ({ ...d, id: d.deckId }))))
      .catch(err => console.error('Failed to load decks:', err))
      .finally(() => setLoading(false))
  }, [])

  const startDeck = async (deck) => {
    const res = await authAxios('get', `/flashcards/${deck.id}`)
    const fullDeck = { ...res.data, id: res.data.deckId }
    setActiveDeck(fullDeck)
    setCardIndex(0)
    setFlipped(false)
    setKnown([])
    setAgain([])
    setSessionSaved(false)
    setView('study')
  }

  const flipCard = () => setFlipped((f) => !f)

  const markKnown = () => {
    setKnown((prev) => [...prev, cardIndex])
    goNext()
  }

  const markAgain = () => {
    setAgain((prev) => [...prev, cardIndex])
    goNext()
  }

  const goNext = () => {
    setFlipped(false)
    if (cardIndex + 1 < activeDeck.cards.length) {
      setCardIndex((i) => i + 1)
    } else {
      setView('results')
    }
  }

  const resetDeck = () => {
    setView('browse')
    setActiveDeck(null)
    setCardIndex(0)
    setFlipped(false)
    setKnown([])
    setAgain([])
    setSessionSaved(false)
  }

  useEffect(() => {
    if (view !== 'results' || !activeDeck || sessionSaved) return

    setSessionSaved(true)

    authAxios('post', `/flashcards/${activeDeck.id}/session`, {
      deckTitle:    activeDeck.title,
      deckCategory: activeDeck.category,
      knownCount:   known.length,
      againCount:   again.length,
      totalCards:   activeDeck.cards.length,
    })
      .then(() => { refreshDashboard(); loadUser() })
      .catch((err) => console.error('Failed to save flashcard session:', err))
  }, [view])

  return (
    <div className={styles.flashcardsPage}>

      {/* ── VIEW 1: Browse decks ── */}
      {view === 'browse' && (
        <>
          <div className={styles.header}>
            <div>
              <h1 className={styles.pageTitle}>🃏 {t('nav.flashcards')}</h1>
              <p className={styles.pageSubtitle}>{decks.length} decks available</p>
            </div>
          </div>

          {loading ? (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '40vh', color: 'var(--text-secondary)' }}>
              Loading decks…
            </div>
          ) : (
            <div className={styles.decksGrid}>
              {decks.map((deck) => (
                <div className={styles.deckCard} key={deck.id}>
                  <div className={styles.deckTop}>
                    <span className={styles.deckIcon}>{deck.icon}</span>
                    <span className={`${styles.badge} ${styles[deck.category]}`}>
                      {deck.category}
                    </span>
                  </div>
                  <h3 className={styles.deckTitle}>{deck.title}</h3>
                  <p className={styles.deckCount}>{deck.cardCount} cards</p>
                  <button
                    className={styles.studyBtn}
                    onClick={() => startDeck(deck)}
                  >
                    📖 Study Deck
                  </button>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {/* ── VIEW 2: Study session ── */}
      {view === 'study' && activeDeck && (
        <div className={styles.studyView}>

          <div className={styles.studyTopBar}>
            <button className={styles.backBtn} onClick={resetDeck}>← Back</button>
            <span className={styles.studyProgress}>
              {cardIndex + 1} / {activeDeck.cards.length}
            </span>
            <div className={styles.studyScore}>
              <span className={styles.knownCount}>✅ {known.length}</span>
              <span className={styles.againCount}>🔁 {again.length}</span>
            </div>
          </div>

          <div className={styles.progressTrack}>
            <div
              className={styles.progressFill}
              style={{ width: `${(cardIndex / activeDeck.cards.length) * 100}%` }}
            />
          </div>

          <button
            type="button"
            className={`${styles.cardWrapper} ${flipped ? styles.flipped : ''}`}
            onClick={flipCard}
            aria-label={flipped ? 'Card showing answer — click to flip back' : 'Click to reveal answer'}
          >
            <div className={styles.cardInner}>
              <div className={styles.cardFront}>
                <span className={styles.cardLabel}>Question</span>
                <p className={styles.cardText}>
                  {activeDeck.cards[cardIndex].front}
                </p>
                <span className={styles.cardHint}>Click to reveal answer</span>
              </div>
              <div className={styles.cardBack}>
                <span className={styles.cardLabel}>Answer</span>
                <p className={styles.cardText}>
                  {activeDeck.cards[cardIndex].back}
                </p>
              </div>
            </div>
          </button>

          {flipped && (
            <div className={styles.actionRow}>
              <button className={styles.againBtn} onClick={markAgain}>
                🔁 Study Again
              </button>
              <button className={styles.knownBtn} onClick={markKnown}>
                ✅ Know It
              </button>
            </div>
          )}

          {!flipped && (
            <p className={styles.flipHint}>👆 Click the card to flip it</p>
          )}

        </div>
      )}

      {/* ── VIEW 3: Results ── */}
      {view === 'results' && activeDeck && (
        <div className={styles.resultsView}>
          <div className={styles.resultsCard}>
            <div className={styles.resultsEmoji}>
              {(() => {
                if (known.length === activeDeck.cards.length) return '🏆'
                if (known.length >= activeDeck.cards.length / 2) return '👍'
                return '📚'
              })()}
            </div>
            <h2 className={styles.resultsTitle}>Session Complete!</h2>
            <p className={styles.resultsSubtitle}>{activeDeck.title}</p>

            <div className={styles.scoreRow}>
              <div className={styles.scoreBox}>
                <span className={styles.scoreNum} style={{ color: '#28c76f' }}>
                  {known.length}
                </span>
                <span className={styles.scoreLabel}>Known</span>
              </div>
              <div className={styles.scoreDivider} />
              <div className={styles.scoreBox}>
                <span className={styles.scoreNum} style={{ color: '#ff9f43' }}>
                  {again.length}
                </span>
                <span className={styles.scoreLabel}>Study Again</span>
              </div>
              <div className={styles.scoreDivider} />
              <div className={styles.scoreBox}>
                <span className={styles.scoreNum} style={{ color: '#6c63ff' }}>
                  {Math.round((known.length / activeDeck.cards.length) * 100)}%
                </span>
                <span className={styles.scoreLabel}>Score</span>
              </div>
            </div>

            {sessionSaved && (
              <p style={{ color: 'var(--accent)', fontSize: '0.8rem', marginBottom: '0.5rem' }}>
                ✓ Session saved
              </p>
            )}

            <div className={styles.resultsActions}>
              <button className={styles.retryBtn} onClick={() => startDeck(activeDeck)}>
                🔄 Study Again
              </button>
              <button className={styles.backToBrowseBtn} onClick={resetDeck}>
                ← All Decks
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  )
}

export default FlashCards
