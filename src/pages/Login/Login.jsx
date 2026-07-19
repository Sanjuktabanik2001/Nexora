import { useAuth0 } from '@auth0/auth0-react'
import { useTranslation } from 'react-i18next'
import { Navigate } from 'react-router-dom'
import styles from './Login.module.scss'

function Login() {
  const { t, i18n } = useTranslation()
  const { loginWithRedirect, isLoading, isAuthenticated } = useAuth0()

  if (isAuthenticated) return <Navigate to="/dashboard" replace />

  const changeLanguage = (lang) => i18n.changeLanguage(lang)

  return (
    <div className={styles.loginPage}>
      <div className={styles.card}>

        <div className={styles.brand}>
          <div className={styles.brandIcon}>🧠</div>
          <h1 className={styles.brandName}>{t('app.name')}</h1>
          <p className={styles.brandTagline}>{t('app.tagline')}</p>
        </div>

        <h2 className={styles.heading}>{t('auth.signIn')}</h2>
        <p className={styles.subheading}>Sign in or create an account to track your progress.</p>

        <button
          className={styles.submitBtn}
          disabled={isLoading}
          onClick={() => loginWithRedirect()}
        >
          {isLoading ? t('auth.loggingIn') : t('auth.signIn')}
        </button>

        <div className={styles.divider}>or</div>

        <button
          className={`${styles.submitBtn} ${styles.signUpBtn}`}
          disabled={isLoading}
          onClick={() => loginWithRedirect({ authorizationParams: { screen_hint: 'signup' } })}
        >
          {t('auth.signUp')}
        </button>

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
