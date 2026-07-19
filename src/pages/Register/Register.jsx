import { useAuth0 } from '@auth0/auth0-react'
import { useTranslation } from 'react-i18next'
import styles from './Register.module.scss'

function Register() {
  const { t, i18n } = useTranslation()
  const { loginWithRedirect, isLoading } = useAuth0()

  const changeLanguage = (lang) => i18n.changeLanguage(lang)

  return (
    <div className={styles.registerPage}>
      <div className={styles.card}>

        <div className={styles.brand}>
          <div className={styles.brandIcon}>🧠</div>
          <h1 className={styles.brandName}>{t('app.name')}</h1>
        </div>

        <h2 className={styles.heading}>Create Account</h2>
        <p className={styles.subheading}>
          Auth0 handles registration securely — your password is never stored by Nexora.
        </p>

        <button
          className={styles.submitBtn}
          disabled={isLoading}
          onClick={() => loginWithRedirect({ authorizationParams: { screen_hint: 'signup' } })}
        >
          {isLoading ? t('common.loading') : t('auth.signUp')}
        </button>

        <div className={styles.divider}>or</div>

        <button
          className={`${styles.submitBtn} ${styles.signInBtn}`}
          disabled={isLoading}
          onClick={() => loginWithRedirect()}
        >
          {t('auth.signIn')}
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

export default Register
