import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import {
  MdPerson, MdEmail, MdLock,
  MdVisibility, MdVisibilityOff, MdCheckCircle
} from 'react-icons/md'
import styles from './Register.module.scss'

// ── Password strength calculator ──────────────────────────────
// Returns { score: 0-4, label, color, width }
function getPasswordStrength(password) {
  if (!password) return null
  let score = 0
  if (password.length >= 8)            score++ // length check
  if (/[A-Z]/.test(password))          score++ // has uppercase
  if (/[0-9]/.test(password))          score++ // has number
  if (/[^A-Za-z0-9]/.test(password))  score++ // has special char

  const levels = [
    { label: 'Weak',   color: '#ea5455', width: '25%',  cls: 'weak'   },
    { label: 'Fair',   color: '#ff9f43', width: '50%',  cls: 'fair'   },
    { label: 'Good',   color: '#00cfe8', width: '75%',  cls: 'good'   },
    { label: 'Strong', color: '#28c76f', width: '100%', cls: 'strong' },
  ]
  return levels[Math.max(0, score - 1)]
}

function Register() {
  const { t, i18n } = useTranslation()
  const navigate = useNavigate()

  // ── Form state ────────────────────────────────────────────────
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    password: '',
    confirmPassword: '',
  })
  const [showPassword, setShowPassword]             = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [error, setError]     = useState('')
  const [loading, setLoading] = useState(false)

  // ── Derived values (recalculated on each render, no extra state needed) ──
  const strength        = getPasswordStrength(formData.password)
  const passwordsMatch  = formData.confirmPassword.length > 0 &&
                          formData.password === formData.confirmPassword

  // ── Handlers ──────────────────────────────────────────────────
  const handleChange = (e) => {
    setError('')
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    // Frontend validation
    if (!formData.fullName || !formData.email || !formData.password || !formData.confirmPassword) {
      setError('Please fill in all fields.')
      return
    }
    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match.')
      return
    }
    if (formData.password.length < 8) {
      setError('Password must be at least 8 characters.')
      return
    }

    setLoading(true)
    try {
      // TEMPORARY: fake register until backend is ready
      // Replace with: const res = await axios.post('/api/auth/register', formData)
      await new Promise((resolve) => setTimeout(resolve, 1000))
      localStorage.setItem('token', 'demo-token')
      localStorage.setItem('user', JSON.stringify({ name: formData.fullName, email: formData.email }))
      navigate('/dashboard')
    } catch (err) {
      setError(err?.response?.data?.message || 'Registration failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const changeLanguage = (lang) => i18n.changeLanguage(lang)

  // ── Render ────────────────────────────────────────────────────
  return (
    <div className={styles.registerPage}>
      <div className={styles.card}>

        {/* Brand */}
        <div className={styles.brand}>
          <div className={styles.brandIcon}>🧠</div>
          <h1 className={styles.brandName}>{t('app.name')}</h1>
        </div>

        <h2 className={styles.heading}>Create Account</h2>
        <p className={styles.subheading}>
          {t('auth.hasAccount')}{' '}
          <Link to="/login" className={styles.loginLink}>{t('auth.signIn')}</Link>
        </p>

        <form className={styles.form} onSubmit={handleSubmit} noValidate>

          {/* Full Name */}
          <div className={styles.field}>
            <label className={styles.label} htmlFor="fullName">
              {t('auth.fullName')}
            </label>
            <div className={styles.inputWrapper}>
              <MdPerson className={styles.inputIcon} />
              <input
                id="fullName"
                name="fullName"
                type="text"
                className={styles.input}
                placeholder="John Doe"
                value={formData.fullName}
                onChange={handleChange}
                autoComplete="name"
              />
            </div>
          </div>

          {/* Email */}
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

          {/* Password */}
          <div className={styles.field}>
            <label className={styles.label} htmlFor="password">
              {t('auth.password')}
            </label>
            <div className={styles.inputWrapper}>
              <MdLock className={styles.inputIcon} />
              <input
                id="password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                className={styles.input}
                placeholder="Min. 8 characters"
                value={formData.password}
                onChange={handleChange}
                autoComplete="new-password"
              />
              <button
                type="button"
                className={styles.eyeBtn}
                onClick={() => setShowPassword((p) => !p)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <MdVisibilityOff /> : <MdVisibility />}
              </button>
            </div>

            {/* Password strength bar — only shows when user types */}
            {formData.password && strength && (
              <div className={styles.strengthBar}>
                <div className={styles.strengthTrack}>
                  <div
                    className={styles.strengthFill}
                    style={{ width: strength.width, background: strength.color }}
                  />
                </div>
                <span className={`${styles.strengthLabel} ${styles[strength.cls]}`}>
                  {strength.label}
                </span>
              </div>
            )}
          </div>

          {/* Confirm Password */}
          <div className={styles.field}>
            <label className={styles.label} htmlFor="confirmPassword">
              {t('auth.confirmPassword')}
            </label>
            <div className={styles.inputWrapper}>
              <MdLock className={styles.inputIcon} />
              <input
                id="confirmPassword"
                name="confirmPassword"
                type={showConfirmPassword ? 'text' : 'password'}
                className={styles.input}
                placeholder="Repeat your password"
                value={formData.confirmPassword}
                onChange={handleChange}
                autoComplete="new-password"
              />
              <button
                type="button"
                className={styles.eyeBtn}
                onClick={() => setShowConfirmPassword((p) => !p)}
                aria-label="Toggle confirm password"
              >
                {showConfirmPassword ? <MdVisibilityOff /> : <MdVisibility />}
              </button>
            </div>

            {/* Live match feedback */}
            {formData.confirmPassword && (
              passwordsMatch
                ? <span className={styles.hintOk}><MdCheckCircle /> Passwords match</span>
                : <span className={styles.hint}>Passwords do not match</span>
            )}
          </div>

          {/* Error */}
          {error && <div className={styles.errorMsg}>{error}</div>}

          {/* Submit */}
          <button type="submit" className={styles.submitBtn} disabled={loading}>
            {loading ? t('common.loading') : t('auth.signUp')}
          </button>

          {/* Terms */}
          <p className={styles.terms}>
            By signing up you agree to our{' '}
            <span>Terms of Service</span> and <span>Privacy Policy</span>
          </p>
        </form>

        {/* Already have account */}
        <p className={styles.loginRow}>
          {t('auth.hasAccount')}{' '}
          <Link to="/login" className={styles.loginLink}>{t('auth.signIn')}</Link>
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

export default Register
