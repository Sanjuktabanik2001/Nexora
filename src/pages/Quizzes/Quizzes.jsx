import { useState, useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { useAppContext } from '../../context/AppContext'
import styles from './Quizzes.module.scss'

function Quizzes() {
  const { t } = useTranslation()
  const { authAxios, refreshDashboard, loadUser } = useAppContext()

  const [quizzes, setQuizzes] = useState([])
  const [loading, setLoading] = useState(true)
  const [view, setView] = useState('list')
  const [activeQuiz, setActiveQuiz] = useState(null)
  const [currentQ, setCurrentQ] = useState(0)
  const [answers, setAnswers] = useState({})
  const [submitted, setSubmitted] = useState(false)
  const [attempts, setAttempts] = useState(0)
  const [wrongOptions, setWrongOptions] = useState([])
  const [resultSaved, setResultSaved] = useState(false)

  useEffect(() => {
    authAxios('get', '/quizzes')
      .then(res => setQuizzes(res.data.map(q => ({ ...q, id: q.quizId }))))
      .catch(err => console.error('Failed to load quizzes:', err))
      .finally(() => setLoading(false))
  }, [])

  const startQuiz = async (quiz) => {
    const res = await authAxios('get', `/quizzes/${quiz.id}`)
    const fullQuiz = { ...res.data, id: res.data.quizId }
    setActiveQuiz(fullQuiz)
    setCurrentQ(0)
    setAnswers({})
    setSubmitted(false)
    setResultSaved(false)
    setView('active')
  }

  const selectAnswer = (optionIndex) => {
    if (submitted) return
    setAnswers((prev) => ({ ...prev, [currentQ]: optionIndex }))
  }

  const submitAnswer = () => {
    if (answers[currentQ] === undefined) return

    const isCorrect = answers[currentQ] === activeQuiz.questions[currentQ].correct

    if (isCorrect) {
      setSubmitted(true)
    } else if (attempts < 1) {
      setWrongOptions((prev) => [...prev, answers[currentQ]])
      setAttempts(1)
      setAnswers((prev) => {
        const updated = { ...prev }
        delete updated[currentQ]
        return updated
      })
    } else {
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

  const buildAnswersArray = () =>
    activeQuiz.questions.map((q, i) => ({
      questionIndex: i,
      selectedOption: answers[i] ?? -1,
      isCorrect: answers[i] === q.correct,
    }))

  useEffect(() => {
    if (view !== 'results' || !activeQuiz || resultSaved) return

    const score = calcScore()
    setResultSaved(true)

    authAxios('post', `/quizzes/${activeQuiz.id}/result`, {
      quizTitle: activeQuiz.title,
      quizCategory: activeQuiz.category,
      score,
      total: activeQuiz.questions.length,
      answers: buildAnswersArray(),
    })
      .then(() => { refreshDashboard(); loadUser() })
      .catch((err) => console.error('Failed to save quiz result:', err))
  }, [view])

  const resetQuiz = () => {
    setView('list')
    setActiveQuiz(null)
    setCurrentQ(0)
    setAnswers({})
    setSubmitted(false)
    setAttempts(0)
    setWrongOptions([])
    setResultSaved(false)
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

          {loading ? (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '40vh', color: 'var(--text-secondary)' }}>
              Loading quizzes…
            </div>
          ) : (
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
                  </div>
                  <button className={styles.startBtn} onClick={() => startQuiz(quiz)}>
                    🚀 Start Quiz
                  </button>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {/* ── VIEW 2: Active quiz ── */}
      {view === 'active' && activeQuiz && (
        <div className={styles.quizActive}>

          <div className={styles.quizTopBar}>
            <button className={styles.backBtn} onClick={resetQuiz}>← Back</button>
            <span className={styles.quizProgress}>
              Question {currentQ + 1} of {activeQuiz.questions.length}
            </span>
          </div>

          <div className={styles.progressTrack}>
            <div
              className={styles.progressFill}
              style={{ width: `${((currentQ + 1) / activeQuiz.questions.length) * 100}%` }}
            />
          </div>

          <div className={styles.questionCard}>
            <h2 className={styles.questionText}>
              {activeQuiz.questions[currentQ].q}
            </h2>

            <div className={styles.options}>
              {activeQuiz.questions[currentQ].options.map((option, i) => {
                const isSelected = answers[currentQ] === i
                const isCorrect  = activeQuiz.questions[currentQ].correct === i

                let optClass = styles.option
                if (submitted) {
                  if (isCorrect)                         optClass = `${styles.option} ${styles.correct}`
                  else if (wrongOptions.includes(i))     optClass = `${styles.option} ${styles.wrong}`
                } else if (wrongOptions.includes(i)) {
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

            {!submitted && attempts === 1 && (
              <div className={styles.feedbackWrong}>
                ❌ Wrong! You have 1 attempt remaining.
              </div>
            )}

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
            {resultSaved && (
              <p style={{ color: 'var(--accent)', fontSize: '0.8rem', marginBottom: '0.5rem' }}>
                ✓ Score saved
              </p>
            )}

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
