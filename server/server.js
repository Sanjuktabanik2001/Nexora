import 'dotenv/config'
import 'express-async-errors'
import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import morgan from 'morgan'
import { connectDB } from './config/db.js'
import { requireAuth } from './middleware/auth.js'
import { errorHandler } from './middleware/errorHandler.js'
import { admin, adminRouter } from './admin/index.js'
import userRoutes from './routes/user.js'
import dashboardRoutes from './routes/dashboard.js'
import progressRoutes from './routes/progress.js'
import topicRoutes from './routes/topics.js'
import quizRoutes from './routes/quizzes.js'
import flashcardRoutes from './routes/flashcards.js'
import documentRoutes from './routes/documents.js'

connectDB()

const app = express()

// AdminJS must be mounted before helmet so its bundled assets aren't blocked by CSP
app.use(admin.options.rootPath, adminRouter)

app.use(helmet())
const ALLOWED_ORIGINS = [
  'http://localhost:5173',
  ...(process.env.CLIENT_URL ? process.env.CLIENT_URL.split(',').map((o) => o.trim()) : []),
]

app.use(cors({
  origin: (origin, cb) => {
    // Allow server-to-server requests (no origin) and listed origins
    if (!origin || ALLOWED_ORIGINS.includes(origin)) return cb(null, true)
    cb(new Error(`CORS: origin ${origin} not allowed`))
  },
  credentials: true,
}))
app.use(morgan('dev'))
app.use(express.json())

app.use('/api', requireAuth)
app.use('/api/user', userRoutes)
app.use('/api/dashboard', dashboardRoutes)
app.use('/api/progress', progressRoutes)
app.use('/api/topics', topicRoutes)
app.use('/api/quizzes', quizRoutes)
app.use('/api/flashcards', flashcardRoutes)
app.use('/api/documents', documentRoutes)

app.use(errorHandler)

const PORT = process.env.PORT || 5000
app.listen(PORT, () => console.log(`Server running on port ${PORT}`))
