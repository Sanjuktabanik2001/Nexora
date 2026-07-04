import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import styles from './FlashCard.module.scss'
import flashcardsData from '../../data/flashcards.json'
function FlashCards() {
  const { t } = useTranslation()

  // 'browse' = deck list, 'study' = active study session
  const [view, setView] = useState('browse')

  // The deck the user picked
  const [activeDeck, setActiveDeck] = useState(null)

  // Index of the current card in the deck
  const [cardIndex, setCardIndex] = useState(0)

  // Whether the current card is flipped (showing answer)
  const [flipped, setFlipped] = useState(false)

  // Cards the user marked "know it"
  const [known, setKnown] = useState([])

  // Cards the user marked "study again"
  const [again, setAgain] = useState([])
    const decks = flashcardsData

  const startDeck = (deck) => {
    setActiveDeck(deck)
    setCardIndex(0)
    setFlipped(false)
    setKnown([])
    setAgain([])
    setView('study')
  }

  const flipCard = () => {
    setFlipped((f) => !f)
  }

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
  }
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
        </>
      )}

      {/* ── VIEW 2: Study session ── */}
      {view === 'study' && activeDeck && (
        <div className={styles.studyView}>

          {/* Top bar */}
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

          {/* Progress bar */}
          <div className={styles.progressTrack}>
            <div
              className={styles.progressFill}
              style={{ width: `${((cardIndex) / activeDeck.cards.length) * 100}%` }}
            />
          </div>

          {/* The card — clicking flips it */}
          {/* The flipped class triggers the CSS 3D rotation */}
          <div
            className={`${styles.cardWrapper} ${flipped ? styles.flipped : ''}`}
            onClick={flipCard}
          >
            <div className={styles.cardInner}>

              {/* Front face — question */}
              <div className={styles.cardFront}>
                <span className={styles.cardLabel}>Question</span>
                <p className={styles.cardText}>
                  {activeDeck.cards[cardIndex].front}
                </p>
                <span className={styles.cardHint}>Click to reveal answer</span>
              </div>

              {/* Back face — answer */}
              <div className={styles.cardBack}>
                <span className={styles.cardLabel}>Answer</span>
                <p className={styles.cardText}>
                  {activeDeck.cards[cardIndex].back}
                </p>
              </div>

            </div>
          </div>

          {/* Action buttons — only show after card is flipped */}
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

          {/* Hint when not yet flipped */}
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
              {known.length === activeDeck.cards.length ? '🏆' :
               known.length >= activeDeck.cards.length / 2 ? '👍' : '📚'}
            </div>
            <h2 className={styles.resultsTitle}>Session Complete!</h2>
            <p className={styles.resultsSubtitle}>{activeDeck.title}</p>

            {/* Score breakdown */}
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