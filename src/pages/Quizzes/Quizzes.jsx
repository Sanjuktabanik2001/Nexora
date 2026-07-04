import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import styles from './Quizzes.module.scss'
import quizzesData from '../../data/quizzes.json'

function Quizzes() {
  const { t } = useTranslation()

  // 3 possible views: 'list' | 'active' | 'results'
  const [view, setView] = useState('list')

  // Which quiz the user picked
  const [activeQuiz, setActiveQuiz] = useState(null)

  // Which question number we're on (0-indexed)
  const [currentQ, setCurrentQ] = useState(0)

  // Stores user's chosen answer index per question
  const [answers, setAnswers] = useState({})

  // Whether the current question has been submitted (show correct/wrong)
  const [submitted, setSubmitted] = useState(false)

  // How many wrong attempts on the current question (max 2)
  const [attempts, setAttempts] = useState(0)

  // Stores indices of wrong options chosen — shown as red during try-again
  const [wrongOptions, setWrongOptions] = useState([])

  // All quizzes with their questions
  const quizzes = quizzesData
  // Helpers
  const startQuiz = (quiz) => {
    setActiveQuiz(quiz)
    setCurrentQ(0)
    setAnswers({})
    setSubmitted(false)
    setView('active')
  }

  const selectAnswer = (optionIndex) => {
    if (submitted) return  // can't change after submitting
    setAnswers((prev) => ({ ...prev, [currentQ]: optionIndex }))
  }

  const submitAnswer = () => {
    if (answers[currentQ] === undefined) return

    const isCorrect = answers[currentQ] === activeQuiz.questions[currentQ].correct

    if (isCorrect) {
      // Correct — finalize immediately
      setSubmitted(true)
    } else if (attempts < 1) {
      // First wrong attempt — mark it red, clear selection, let them try again
      setWrongOptions((prev) => [...prev, answers[currentQ]])
      setAttempts(1)
      setAnswers((prev) => {
        const updated = { ...prev }
        delete updated[currentQ]  // clear so they can pick a fresh option
        return updated
      })
    } else {
      // Second wrong attempt — game over for this question, reveal correct
      setWrongOptions((prev) => [...prev, answers[currentQ]])
      setSubmitted(true)
    }
  }

  const nextQuestion = () => {
    if (currentQ + 1 < activeQuiz.questions.length) {
      setCurrentQ((q) => q + 1)
      setSubmitted(false)
      setAttempts(0)
      setWrongOptions([])
    } else {
      setView('results')
    }
  }

  const calcScore = () => {
    if (!activeQuiz) return 0
    return activeQuiz.questions.reduce((score, q, i) => {
      return answers[i] === q.correct ? score + 1 : score
    }, 0)
  }

  const resetQuiz = () => {
    setView('list')
    setActiveQuiz(null)
    setCurrentQ(0)
    setAnswers({})
    setSubmitted(false)
    setAttempts(0)
    setWrongOptions([])
  }

  return (
    <div className={styles.quizzesPage}>

      {/* ── VIEW 1: Quiz list ── */}
      {view === 'list' && (
        <>
          <div className={styles.header}>
            <div>
              <h1 className={styles.pageTitle}>🧩 {t('nav.quizzes')}</h1>
              <p className={styles.pageSubtitle}>{quizzes.length} quizzes available</p>
            </div>
          </div>

          <div className={styles.quizGrid}>
            {quizzes.map((quiz) => (
              <div className={styles.quizCard} key={quiz.id}>
                <div className={styles.quizCardTop}>
                  <span className={styles.quizIcon}>{quiz.icon}</span>
                  <span className={`${styles.badge} ${styles[quiz.category]}`}>
                    {quiz.category}
                  </span>
                </div>
                <h3 className={styles.quizTitle}>{quiz.title}</h3>
                <p className={styles.quizDesc}>{quiz.desc}</p>
                <div className={styles.quizMeta}>
                  <span>⏱ {quiz.duration}</span>
                  <span>❓ {quiz.questions.length} questions</span>
                </div>
                <button className={styles.startBtn} onClick={() => startQuiz(quiz)}>
                  🚀 Start Quiz
                </button>
              </div>
            ))}
          </div>
        </>
      )}

      {/* ── VIEW 2: Active quiz ── */}
      {view === 'active' && activeQuiz && (
        <div className={styles.quizActive}>

          {/* Top bar: back + progress */}
          <div className={styles.quizTopBar}>
            <button className={styles.backBtn} onClick={resetQuiz}>← Back</button>
            <span className={styles.quizProgress}>
              Question {currentQ + 1} of {activeQuiz.questions.length}
            </span>
          </div>

          {/* Progress track */}
          <div className={styles.progressTrack}>
            <div
              className={styles.progressFill}
              style={{ width: `${((currentQ + 1) / activeQuiz.questions.length) * 100}%` }}
            />
          </div>

          {/* Question card */}
          <div className={styles.questionCard}>
            <h2 className={styles.questionText}>
              {activeQuiz.questions[currentQ].q}
            </h2>

            {/* Options */}
            <div className={styles.options}>
              {activeQuiz.questions[currentQ].options.map((option, i) => {
                const isSelected = answers[currentQ] === i
                const isCorrect  = activeQuiz.questions[currentQ].correct === i

                // Determine style after submission
                // Determine style after submission
                let optClass = styles.option
                if (submitted) {
                  if (isCorrect)                         optClass = `${styles.option} ${styles.correct}`
                  else if (wrongOptions.includes(i))     optClass = `${styles.option} ${styles.wrong}`
                } else if (wrongOptions.includes(i)) {
                  // Show red for previously wrong attempt during try-again phase
                  optClass = `${styles.option} ${styles.wrong}`
                } else if (isSelected) {
                  optClass = `${styles.option} ${styles.selected}`
                }

                return (
                  <button
                    key={i}
                    className={optClass}
                    onClick={() => selectAnswer(i)}
                  >
                    <span className={styles.optionLetter}>
                      {['A', 'B', 'C', 'D'][i]}
                    </span>
                    {option}
                  </button>
                )
              })}
            </div>

            {/* Try-again warning — only after first wrong attempt */}
            {!submitted && attempts === 1 && (
              <div className={styles.feedbackWrong}>
                ❌ Wrong! You have 1 attempt remaining.
              </div>
            )}

            {/* Final feedback after submission */}
            {submitted && (
              <div className={
                answers[currentQ] === activeQuiz.questions[currentQ].correct
                  ? styles.feedbackCorrect
                  : styles.feedbackWrong
              }>
                {answers[currentQ] === activeQuiz.questions[currentQ].correct
                  ? '✅ Correct!'
                  : `❌ Used all attempts — correct answer: ${activeQuiz.questions[currentQ].options[activeQuiz.questions[currentQ].correct]}`
                }
              </div>
            )}

            {/* Action buttons */}
            <div className={styles.actionRow}>
              {!submitted ? (
                <button
                  className={styles.submitBtn}
                  onClick={submitAnswer}
                  disabled={answers[currentQ] === undefined}
                >
                  Submit Answer
                </button>
              ) : (
                <button className={styles.nextBtn} onClick={nextQuestion}>
                  {currentQ + 1 < activeQuiz.questions.length ? 'Next Question →' : 'See Results 🎉'}
                </button>
              )}
            </div>
          </div>

        </div>
      )}

      {/* ── VIEW 3: Results ── */}
      {view === 'results' && activeQuiz && (
        <div className={styles.results}>
          <div className={styles.resultsCard}>
            <div className={styles.resultsEmoji}>
              {calcScore() === activeQuiz.questions.length ? '🏆' :
               calcScore() >= activeQuiz.questions.length / 2 ? '👍' : '📚'}
            </div>
            <h2 className={styles.resultsTitle}>Quiz Complete!</h2>
            <div className={styles.scoreCircle}>
              <span className={styles.scoreNum}>{calcScore()}</span>
              <span className={styles.scoreTotal}>/ {activeQuiz.questions.length}</span>
            </div>
            <p className={styles.scoreMsg}>
              {calcScore() === activeQuiz.questions.length
                ? 'Perfect score! Outstanding!'
                : calcScore() >= activeQuiz.questions.length / 2
                ? 'Good job! Keep practicing.'
                : 'Keep studying — you got this!'}
            </p>

            {/* Answer review */}
            <div className={styles.reviewList}>
              {activeQuiz.questions.map((q, i) => (
                <div key={i} className={styles.reviewItem}>
                  <span className={styles.reviewStatus}>
                    {answers[i] === q.correct ? '✅' : '❌'}
                  </span>
                  <span className={styles.reviewQ}>{q.q}</span>
                </div>
              ))}
            </div>

            <button className={styles.retryBtn} onClick={resetQuiz}>
              ← Back to Quizzes
            </button>
          </div>
        </div>
      )}

    </div>
  )
}

export default Quizzes