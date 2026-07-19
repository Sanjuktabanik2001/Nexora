import AdminJS from 'adminjs'
import AdminJSExpress from '@adminjs/express'
import * as AdminJSMongoose from '@adminjs/mongoose'
import TopicContent from '../models/TopicContent.js'
import LessonContent from '../models/LessonContent.js'
import QuizContent from '../models/QuizContent.js'
import FlashcardContent from '../models/FlashcardContent.js'
import DocumentContent from '../models/DocumentContent.js'

AdminJS.registerAdapter({
  Resource: AdminJSMongoose.Resource,
  Database: AdminJSMongoose.Database,
})

const admin = new AdminJS({
  resources: [
    { resource: TopicContent, options: { navigation: { name: 'Content' } } },
    { resource: LessonContent, options: { navigation: { name: 'Content' } } },
    { resource: QuizContent, options: { navigation: { name: 'Content' } } },
    { resource: FlashcardContent, options: { navigation: { name: 'Content' } } },
    { resource: DocumentContent, options: { navigation: { name: 'Content' } } },
  ],
  branding: {
    companyName: 'Nexora Admin',
    logo: false,
  },
  rootPath: '/admin',
})

const COOKIE_SECRET = process.env.ADMIN_COOKIE_SECRET || 'nexora-admin-secret-key-32chars!'

const adminRouter = AdminJSExpress.buildAuthenticatedRouter(
  admin,
  {
    authenticate: async (email, password) => {
      if (email === process.env.ADMIN_EMAIL && password === process.env.ADMIN_PASSWORD) {
        return { email }
      }
      return null
    },
    cookieName: 'adminjs',
    cookiePassword: COOKIE_SECRET,
  },
  null,
  {
    resave: false,
    saveUninitialized: true,
    secret: COOKIE_SECRET,
  }
)

export { admin, adminRouter }
