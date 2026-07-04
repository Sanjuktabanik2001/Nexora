import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { MdEmail, MdLock, MdVisibility, MdVisibilityOff } from 'react-icons/md'
import styles from './Login.module.scss'

function Login() {
  // ── i18n ──────────────────────────────────────────────────────
  // t('auth.login') looks up the key in your en.json / es.json
  const { t, i18n } = useTranslation()

  // ── Router ────────────────────────────────────────────────────
  // useNavigate lets us redirect programmatically after login
  const navigate = useNavigate()

  // ── Local state ───────────────────────────────────────────────
  const [formData, setFormData] = useState({ email: '', password: '' })
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  // ── Handlers ──────────────────────────────────────────────────
  // Single handler for all inputs — reads input name to update correct field
  const handleChange = (e) => {
    setError('') // clear error when user types
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault() // prevent browser page reload

    // Basic frontend validation before hitting the API
    if (!formData.email || !formData.password) {
      setError('Please fill in all fields.')
      return
    }

    setLoading(true)

    try {
      // ── TEMPORARY: fake login until backend is ready ───────────
      // When backend is built, replace this block with:
      //   const res = await axios.post('/api/auth/login', formData)
      //   localStorage.setItem('token', res.data.token)
      await new Promise((resolve) => setTimeout(resolve, 1000)) // simulate network delay
      localStorage.setItem('token', 'demo-token')
      localStorage.setItem('user', JSON.stringify({ name: 'Learner', email: formData.email }))
      // ────────────────────────────────────────────────────────────

      navigate('/dashboard') // redirect to dashboard on success
    } catch (err) {
      setError(err?.response?.data?.message || 'Login failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  // ── Language switcher ─────────────────────────────────────────
  const changeLanguage = (lang) => {
    i18n.changeLanguage(lang) // i18next saves to localStorage automatically
  }

  // ── Render ────────────────────────────────────────────────────
  return (
    <div className={styles.loginPage}>
      <div className={styles.card}>

        {/* Brand */}
        <div className={styles.brand}>
          <div className={styles.brandIcon}>🧠</div>
          <h1 className={styles.brandName}>{t('app.name')}</h1>
          <p className={styles.brandTagline}>{t('app.tagline')}</p>
        </div>

        {/* Heading */}
        <h2 className={styles.heading}>{t('auth.signIn')}</h2>
        <p className={styles.subheading}>{t('auth.noAccount')}{' '}
          <Link to="/register" className={styles.registerLink}>
            {t('auth.signUp')}
          </Link>
        </p>

        {/* Form */}
        <form className={styles.form} onSubmit={handleSubmit} noValidate>

          {/* Email field */}
          <div className={styles.field}>
            <label className={styles.label} htmlFor="email">
              {t('auth.email')}
            </label>
            <div className={styles.inputWrapper}>
              <MdEmail className={styles.inputIcon} />
              <input
                id="email"
                name="email"
                type="email"
                className={styles.input}
                placeholder="you@example.com"
                value={formData.email}
                onChange={handleChange}
                autoComplete="email"
              />
            </div>
          </div>

          {/* Password field */}
          <div className={styles.field}>
            <label className={styles.label} htmlFor="password">
              {t('auth.password')}
            </label>
            <div className={styles.inputWrapper}>
              <MdLock className={styles.inputIcon} />
              <input
                id="password"
                name="password"
                // toggle between text and password to show/hide
                type={showPassword ? 'text' : 'password'}
                className={styles.input}
                placeholder="••••••••"
                value={formData.password}
                onChange={handleChange}
                autoComplete="current-password"
              />
              <button
                type="button"
                className={styles.eyeBtn}
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <MdVisibilityOff /> : <MdVisibility />}
              </button>
            </div>
          </div>

          {/* Forgot password */}
          <div className={styles.forgotRow}>
            <span className={styles.forgotLink}>{t('auth.forgotPassword')}</span>
          </div>

          {/* Error message — only shown when error state is set */}
          {error && <div className={styles.errorMsg}>{error}</div>}

          {/* Submit */}
          <button type="submit" className={styles.submitBtn} disabled={loading}>
            {loading ? t('auth.loggingIn') : t('auth.signIn')}
          </button>
        </form>

        {/* Divider */}
        <div className={styles.divider}>or</div>

        {/* Register link */}
        <p className={styles.registerRow}>
          {t('auth.noAccount')}{' '}
          <Link to="/register" className={styles.registerLink}>
            {t('auth.signUp')}
          </Link>
        </p>

        {/* Language switcher */}
        <div className={styles.langSwitcher}>
          <button
            onClick={() => changeLanguage('en')}
            className={i18n.language === 'en' ? styles.active : ''}
          >
            🇺🇸 EN
          </button>
          <button
            onClick={() => changeLanguage('es')}
            className={i18n.language === 'es' ? styles.active : ''}
          >
            🇪🇸 ES
          </button>
        </div>

      </div>
    </div>
  )
}

export default Login
