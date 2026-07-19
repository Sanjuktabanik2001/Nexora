import 'dotenv/config'
import mongoose from 'mongoose'
import LessonContent from '../models/LessonContent.js'

const MONGO_URI = process.env.MONGO_URI
if (!MONGO_URI) { console.error('MONGO_URI missing in .env'); process.exit(1) }

const lessons = [

  // ── Topic 1: Introduction to MongoDB ────────────────────────────────
  {
    lessonId: 101, topicId: 1, order: 1, duration: '8 min', type: 'concept',
    title: 'What is MongoDB?',
    keyPoints: ['Document-oriented vs relational databases', 'Collections, documents and fields explained', 'Why MongoDB fits the MERN stack'],
    content: `## What is MongoDB?

MongoDB is a **document-oriented NoSQL database** that stores data as flexible JSON-like documents instead of tables and rows.

### Why MongoDB?

- **Flexible schema** — documents in the same collection can have different fields
- **Horizontally scalable** — built to scale across many servers
- **Developer-friendly** — data maps naturally to JavaScript objects
- **Rich queries** — supports filtering, aggregation, full-text search, geospatial queries

### MongoDB vs SQL

| Feature | MongoDB | SQL |
|---|---|---|
| Structure | JSON documents | Tables & rows |
| Schema | Flexible | Rigid |
| Relations | Embedded / referenced | Foreign keys & JOINs |
| Query language | MQL | SQL |

### The MERN Connection

In the MERN stack, MongoDB is the **M** — it stores all your application data. Node.js communicates with it via **Mongoose**, an ODM that adds schema validation and query helpers on top of the native driver.

\`\`\`js
// A MongoDB document looks just like a JS object
const user = {
  _id: ObjectId("507f1f77bcf86cd799439011"),
  name: "Alice",
  email: "alice@example.com",
  createdAt: new Date()
}
\`\`\`

### Key Vocabulary

| Term | Description |
|---|---|
| Database | Container for collections |
| Collection | Group of documents (like a table) |
| Document | Single record (like a row) |
| Field | A key-value pair inside a document |`,
  },

  {
    lessonId: 102, topicId: 1, order: 2, duration: '10 min', type: 'reading',
    title: 'Documents and Collections',
    keyPoints: ['Document structure and the 16 MB limit', 'Schema-free collections vs SQL tables', 'Embedded vs referenced data patterns'],
    content: `## Documents and Collections

### Documents

Every piece of data in MongoDB is stored as a **document** — a JSON-like object:

\`\`\`json
{
  "_id": "507f1f77bcf86cd799439011",
  "title": "Introduction to MongoDB",
  "category": "mongodb",
  "tags": ["database", "nosql", "backend"],
  "author": {
    "name": "Alice",
    "email": "alice@example.com"
  }
}
\`\`\`

**Document rules:**
- Maximum size: **16 MB**
- Every document has a unique \`_id\` (auto-created as ObjectId if omitted)
- Field names cannot start with \`$\` or contain \`.\`
- Values can be strings, numbers, booleans, arrays, nested objects, dates, or null

### Collections

A collection is a group of related documents — like a table in SQL, but **schema-free**:

\`\`\`js
// All valid documents in the same "products" collection
{ name: "Laptop",   price: 999, stock: 50 }
{ name: "Keyboard", price: 79,  color: "black" }
{ name: "Monitor",  price: 399, features: ["HDR", "4K"] }
\`\`\`

Collections are created automatically when you first insert into them.

### Embedded vs Referenced Data

**Embedded** — store related data inside one document (best for data always read together):

\`\`\`json
{
  "order": "ORD-001",
  "items": [
    { "product": "Laptop", "qty": 1, "price": 999 }
  ]
}
\`\`\`

**Referenced** — link by ID (best for frequently-updated or shared data):

\`\`\`json
{ "order": "ORD-001", "customerId": "user_123" }
{ "_id": "user_123",  "name": "Bob", "email": "bob@example.com" }
\`\`\`

Choose embedded when you always read the data together. Choose references when the data changes often or is shared across multiple documents.`,
  },

  {
    lessonId: 103, topicId: 1, order: 3, duration: '6 min', type: 'concept',
    title: 'BSON Data Types',
    keyPoints: ['Common types: String, Number, Date, Array, Object', 'ObjectId structure and auto-generated IDs', 'Mapping JavaScript types in Mongoose schemas'],
    content: `## BSON Data Types

MongoDB stores data as **BSON** (Binary JSON) — an extension of JSON that adds extra data types.

### Common Types

| Type | Example | Note |
|---|---|---|
| String | \`"hello"\` | UTF-8 encoded |
| Int32 / Double | \`42\`, \`3.14\` | Use Number in Mongoose |
| Boolean | \`true\` / \`false\` | |
| Date | \`ISODate("2024-01-15")\` | Always store as Date, not string |
| Array | \`["a", "b"]\` | Can hold any type |
| Object | \`{ key: "value" }\` | Nested document |
| ObjectId | \`ObjectId("507f...")\` | Auto-generated unique ID |
| Null | \`null\` | |

### ObjectId

Every document's default \`_id\` is an **ObjectId** — a 12-byte unique identifier:
- 4 bytes: Unix timestamp
- 5 bytes: random process value
- 3 bytes: incrementing counter

\`\`\`js
import { ObjectId } from 'mongodb'

const id = new ObjectId()
console.log(id.toString())      // "507f1f77bcf86cd799439011"
console.log(id.getTimestamp())  // Date object — creation time for free!
\`\`\`

### Always Use Date Objects for Dates

\`\`\`js
// ✅ Stored as Date — enables date queries and sorting
{ createdAt: new Date() }

// ❌ Stored as string — can't do date arithmetic or range queries
{ createdAt: "2024-01-15" }
\`\`\`

### Mongoose Schema Types

Mongoose maps JavaScript types to BSON automatically:

\`\`\`js
const schema = new Schema({
  name:      String,
  age:       Number,
  isActive:  Boolean,
  tags:      [String],
  createdAt: { type: Date, default: Date.now },
  profile:   { bio: String, avatar: String },
})
\`\`\``,
  },

  // ── Topic 2: CRUD Operations ─────────────────────────────────────────
  {
    lessonId: 201, topicId: 2, order: 1, duration: '10 min', type: 'exercise',
    title: 'Creating Documents',
    keyPoints: ['insertOne and insertMany in the MongoDB shell', 'Mongoose Model.create() and new Model().save()', 'Schema validation before insert'],
    content: `## Creating Documents

In MongoDB / Mongoose, you create documents with **insertOne**, **insertMany**, or the Mongoose \`save()\` / \`create()\` methods.

### insertOne (MongoDB Shell)

\`\`\`js
db.users.insertOne({
  name: "Alice",
  email: "alice@example.com",
  role: "admin",
  createdAt: new Date()
})
// Returns: { acknowledged: true, insertedId: ObjectId("...") }
\`\`\`

### insertMany

\`\`\`js
db.products.insertMany([
  { name: "Laptop",   price: 999 },
  { name: "Keyboard", price: 79  },
  { name: "Mouse",    price: 29  }
])
// Returns: { acknowledged: true, insertedIds: { 0: ..., 1: ..., 2: ... } }
\`\`\`

### Mongoose Model.create()

\`\`\`js
import User from './models/User.js'

// Single document
const user = await User.create({
  name: "Bob",
  email: "bob@example.com",
  password: hashedPassword
})
console.log(user._id)  // auto-generated ObjectId

// Multiple documents
const products = await Product.create([
  { name: "Laptop",   price: 999 },
  { name: "Keyboard", price: 79  },
])
\`\`\`

### new Model() + save()

\`\`\`js
const post = new Post({
  title: "My First Post",
  content: "Hello world!",
  author: userId
})

await post.save()  // validates against schema then inserts
\`\`\`

### Mongoose Validates Before Inserting

Mongoose runs schema validation before sending data to MongoDB:

\`\`\`js
const userSchema = new Schema({
  email: { type: String, required: true, unique: true },
  age:   { type: Number, min: 0, max: 120 }
})

// This will throw a ValidationError — email is required
await User.create({ name: "Alice" })
\`\`\``,
  },

  {
    lessonId: 202, topicId: 2, order: 2, duration: '12 min', type: 'reading',
    title: 'Reading and Querying Documents',
    keyPoints: ['find(), findOne(), findById() patterns', 'Query operators: $gt, $in, $or, $ne', 'Sorting, limiting, skipping and pagination'],
    content: `## Reading and Querying Documents

MongoDB's query language lets you filter, sort, and project documents with precision.

### find() and findOne()

\`\`\`js
// Find all documents
const all = await User.find()

// Find with a filter
const admins = await User.find({ role: "admin" })

// Find one (returns null if not found)
const user = await User.findOne({ email: "alice@example.com" })
const byId = await User.findById("507f1f77bcf86cd799439011")
\`\`\`

### Query Operators

\`\`\`js
// Comparison
User.find({ age: { $gt: 18 } })          // age > 18
User.find({ age: { $gte: 18, $lt: 65 } }) // 18 <= age < 65
User.find({ role: { $in: ["admin", "mod"] } }) // role is admin or mod
User.find({ role: { $ne: "banned" } })    // role != banned

// Logical
User.find({ $and: [{ age: { $gt: 18 } }, { role: "user" }] })
User.find({ $or:  [{ role: "admin" }, { role: "mod" }] })

// String matching
User.find({ name: /^Ali/i })             // starts with "Ali" (case-insensitive)
\`\`\`

### Projection — Select Specific Fields

\`\`\`js
// Include only name and email (exclude _id)
User.find({}, { name: 1, email: 1, _id: 0 })

// Exclude password
User.find({}).select('-password -__v')
\`\`\`

### Sorting, Limiting, Skipping

\`\`\`js
// Latest 10 posts
Post.find().sort({ createdAt: -1 }).limit(10)

// Pagination: page 2, 10 items per page
const page = 2, limit = 10
Post.find().skip((page - 1) * limit).limit(limit)
\`\`\`

### Chaining Queries

\`\`\`js
const results = await Product
  .find({ price: { $lt: 100 } })
  .sort({ price: 1 })
  .limit(20)
  .select('name price')
  .lean()  // returns plain JS objects, faster for read-only
\`\`\``,
  },

  {
    lessonId: 203, topicId: 2, order: 3, duration: '10 min', type: 'exercise',
    title: 'Updating and Deleting Documents',
    keyPoints: ['Update operators: $set, $inc, $push, $pull', 'findByIdAndUpdate with { new: true }', 'Upsert: insert or update in one call'],
    content: `## Updating and Deleting Documents

### Updating with updateOne / updateMany

\`\`\`js
// Update one: set a new value
await User.updateOne(
  { email: "alice@example.com" },   // filter
  { $set: { role: "moderator" } }   // update
)

// Update many: add a field to all documents
await Product.updateMany(
  {},                                    // match all
  { $set: { isActive: true } }
)
\`\`\`

### Common Update Operators

\`\`\`js
// $set — add or replace fields
{ $set: { name: "New Name", updatedAt: new Date() } }

// $unset — remove a field
{ $unset: { temporaryField: "" } }

// $inc — increment a number
{ $inc: { views: 1, points: -5 } }

// $push — append to an array
{ $push: { tags: "mongodb" } }

// $pull — remove from an array
{ $pull: { tags: "outdated" } }

// $addToSet — push only if not already present
{ $addToSet: { roles: "editor" } }
\`\`\`

### findByIdAndUpdate / findOneAndUpdate

Returns the updated document (use \`{ new: true }\` to get the new version):

\`\`\`js
const updated = await User.findByIdAndUpdate(
  userId,
  { $set: { bio: "Updated bio" } },
  { new: true, runValidators: true }
)
\`\`\`

### Deleting Documents

\`\`\`js
// Delete one
await User.deleteOne({ email: "spam@example.com" })

// Delete many
await Session.deleteMany({ expiresAt: { $lt: new Date() } })

// Find and delete — returns the deleted document
const deleted = await Post.findByIdAndDelete(postId)
if (!deleted) return res.status(404).json({ error: 'Post not found' })
\`\`\`

### Upsert — Insert or Update

\`\`\`js
await UserPrefs.findOneAndUpdate(
  { userId },
  { $set: { theme: "dark" } },
  { upsert: true, new: true }  // create if doesn't exist
)
\`\`\``,
  },

  // ── Topic 3: Express.js Fundamentals ────────────────────────────────
  {
    lessonId: 301, topicId: 3, order: 1, duration: '10 min', type: 'exercise',
    title: 'Creating Your First Express Server',
    keyPoints: ['express() app setup and app.listen()', 'req.body, req.query and req.headers', 'Recommended project folder structure'],
    content: `## Creating Your First Express Server

Express is a minimal, unopinionated web framework for Node.js. It handles HTTP requests and lets you build APIs and web apps quickly.

### Setup

\`\`\`bash
npm init -y
npm install express dotenv
\`\`\`

### The Minimal Server

\`\`\`js
import express from 'express'

const app = express()
const PORT = process.env.PORT || 3000

app.use(express.json())   // parse JSON request bodies

app.get('/', (req, res) => {
  res.json({ message: 'Hello from Express!' })
})

app.listen(PORT, () => {
  console.log(\`Server running on http://localhost:\${PORT}\`)
})
\`\`\`

### Request and Response Objects

\`\`\`js
app.post('/echo', (req, res) => {
  const body   = req.body          // parsed JSON body
  const query  = req.query.name    // ?name=Alice from URL
  const header = req.headers['authorization']

  res.status(200).json({ received: body })
  // or: res.status(404).send('Not Found')
  // or: res.redirect('/login')
})
\`\`\`

### Using .env for Config

\`\`\`js
import 'dotenv/config'

const PORT = process.env.PORT || 3000
const MONGO_URI = process.env.MONGO_URI
\`\`\`

Create a \`.env\` file:
\`\`\`
PORT=5000
MONGO_URI=mongodb+srv://...
\`\`\`

Never commit \`.env\` to version control — add it to \`.gitignore\`.

### Structuring a Real Project

\`\`\`
server/
  server.js          ← entry point, starts Express
  routes/
    users.js         ← route handlers grouped by resource
  controllers/
    userController.js ← business logic
  models/
    User.js           ← Mongoose schemas
  middleware/
    auth.js           ← JWT verification, etc.
\`\`\``,
  },

  {
    lessonId: 302, topicId: 3, order: 2, duration: '10 min', type: 'reading',
    title: 'Routing in Express',
    keyPoints: ['GET, POST, PUT, PATCH, DELETE route handlers', 'URL params (:id) and query strings (?key=value)', 'Express Router for modular, grouped routes'],
    content: `## Routing in Express

Routing maps HTTP methods and URL paths to handler functions.

### Basic Routes

\`\`\`js
app.get('/users',     (req, res) => { /* list users */ })
app.post('/users',    (req, res) => { /* create user */ })
app.put('/users/:id', (req, res) => { /* replace user */ })
app.patch('/users/:id',(req, res)=> { /* partial update */ })
app.delete('/users/:id',(req, res)=>{ /* delete user */ })
\`\`\`

### URL Parameters

\`\`\`js
app.get('/users/:id/posts/:postId', (req, res) => {
  const { id, postId } = req.params  // extracted from URL
  res.json({ userId: id, postId })
})

// GET /users/42/posts/7
// → req.params = { id: '42', postId: '7' }
\`\`\`

Note: \`req.params\` values are always **strings** — convert with \`Number()\` as needed.

### Query Strings

\`\`\`js
app.get('/products', (req, res) => {
  const { category, sort = 'price', page = 1 } = req.query
  // GET /products?category=laptop&sort=price&page=2
})
\`\`\`

### Express Router — Modular Routes

Group related routes into a Router and mount it in \`server.js\`:

\`\`\`js
// routes/users.js
import { Router } from 'express'
const router = Router()

router.get('/',    getUsers)
router.post('/',   createUser)
router.get('/:id', getUser)

export default router
\`\`\`

\`\`\`js
// server.js
import userRoutes from './routes/users.js'
app.use('/api/users', userRoutes)
// router.get('/') → handles GET /api/users
// router.get('/:id') → handles GET /api/users/123
\`\`\`

### Route Order Matters

Express matches routes **top-to-bottom**. Put specific routes before parameterized ones:

\`\`\`js
router.get('/results', getResults)  // ✅ matched before /:id
router.get('/:id',     getOne)
\`\`\``,
  },

  {
    lessonId: 303, topicId: 3, order: 3, duration: '10 min', type: 'concept',
    title: 'Middleware Explained',
    keyPoints: ['The req → middleware → handler → res flow', 'next() and how to stop the chain', 'Error handling middleware (4 arguments)'],
    content: `## Middleware Explained

Middleware functions have access to \`req\`, \`res\`, and \`next\`. They run between the incoming request and the final route handler.

\`\`\`
Request → middleware 1 → middleware 2 → route handler → Response
\`\`\`

### How Middleware Works

\`\`\`js
const logger = (req, res, next) => {
  console.log(\`\${req.method} \${req.url}\`)
  next()  // ← must call next() or the request hangs!
}

app.use(logger)   // applies to all routes
\`\`\`

### Built-in Express Middleware

\`\`\`js
app.use(express.json())           // parse JSON bodies
app.use(express.urlencoded({ extended: true }))  // parse form data
app.use(express.static('public')) // serve static files
\`\`\`

### Route-level Middleware

\`\`\`js
const requireAuth = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1]
  if (!token) return res.status(401).json({ error: 'No token' })
  // verify token...
  next()
}

// Apply only to this route
app.get('/profile', requireAuth, getProfile)

// Apply to a group via Router
router.use(requireAuth)
router.get('/me', getMe)
\`\`\`

### Error Handling Middleware

Error middleware takes **4 arguments** — Express identifies it by the \`err\` first param:

\`\`\`js
app.use((err, req, res, next) => {
  console.error(err.stack)
  const status = err.status || 500
  res.status(status).json({ error: err.message || 'Internal server error' })
})
\`\`\`

Register error handlers **last** (after all routes).

### Middleware Execution Order

\`\`\`js
app.use(helmet())        // 1. security headers
app.use(cors())          // 2. CORS
app.use(morgan('dev'))   // 3. logging
app.use(express.json())  // 4. body parsing

app.use('/api', requireAuth)  // 5. auth (only for /api)
app.use('/api/users', userRoutes)

app.use(errorHandler)    // last — catches errors from all routes
\`\`\``,
  },

  // ── Topic 4: REST API Design ─────────────────────────────────────────
  {
    lessonId: 401, topicId: 4, order: 1, duration: '8 min', type: 'concept',
    title: 'REST Principles',
    keyPoints: ['6 REST constraints (stateless, uniform interface…)', 'Resource-based URL design with nouns', 'Statelessness — JWT vs session auth'],
    content: `## REST Principles

REST (Representational State Transfer) is an architectural style for designing networked APIs. A REST API uses HTTP and a set of conventions to make APIs predictable and easy to use.

### The 6 Constraints of REST

1. **Client-Server** — the client and server are separate; UI concerns are decoupled from data storage
2. **Stateless** — every request contains all the information needed; no session state on the server
3. **Cacheable** — responses can be cached to improve performance
4. **Uniform Interface** — consistent conventions (URL patterns, HTTP methods, status codes)
5. **Layered System** — client doesn't need to know if it's talking to the real server or a proxy
6. **Code on Demand** (optional) — server can send executable code to the client

### Resources and URLs

In REST, everything is a **resource** identified by a URL:

\`\`\`
/users            → the collection of all users
/users/42         → the specific user with id 42
/users/42/posts   → posts belonging to user 42
/posts/7/comments → comments on post 7
\`\`\`

**Good URL conventions:**
- Use nouns, not verbs: \`/users\` not \`/getUsers\`
- Lowercase, hyphen-separated: \`/blog-posts\` not \`/blogPosts\`
- Plural for collections: \`/products\` not \`/product\`
- Nest sparingly — max 2 levels deep to avoid complexity

### Statelessness in Practice

\`\`\`
// ❌ Stateful — server must remember session
POST /login   → server stores "user 42 is logged in"
GET  /profile → server checks "who is logged in?"

// ✅ Stateless (REST) — client sends credentials every time
GET /profile
Authorization: Bearer eyJhbGciOi...  ← JWT carries identity
\`\`\`

Each request is self-contained. This makes REST APIs easy to scale horizontally.`,
  },

  {
    lessonId: 402, topicId: 4, order: 2, duration: '10 min', type: 'reading',
    title: 'HTTP Methods & Status Codes',
    keyPoints: ['GET, POST, PUT, PATCH, DELETE — when to use each', '2xx success, 4xx client errors, 5xx server errors', 'Idempotency and safe methods explained'],
    content: `## HTTP Methods & Status Codes

### HTTP Methods (Verbs)

| Method | Action | Body | Idempotent? |
|---|---|---|---|
| GET | Retrieve resource | No | Yes |
| POST | Create new resource | Yes | No |
| PUT | Replace entire resource | Yes | Yes |
| PATCH | Partial update | Yes | No |
| DELETE | Remove resource | No | Yes |

\`\`\`
GET    /posts          → list all posts
POST   /posts          → create a new post
GET    /posts/7        → get post #7
PUT    /posts/7        → replace post #7 entirely
PATCH  /posts/7        → update specific fields of post #7
DELETE /posts/7        → delete post #7
\`\`\`

### HTTP Status Codes

**2xx — Success**
| Code | Name | When to use |
|---|---|---|
| 200 | OK | Successful GET, PATCH, DELETE |
| 201 | Created | Successful POST (resource created) |
| 204 | No Content | Success with no body (DELETE) |

**4xx — Client Errors**
| Code | Name | When to use |
|---|---|---|
| 400 | Bad Request | Invalid input, missing fields |
| 401 | Unauthorized | Not logged in / token missing |
| 403 | Forbidden | Logged in but no permission |
| 404 | Not Found | Resource doesn't exist |
| 409 | Conflict | Duplicate (e.g. email already taken) |
| 422 | Unprocessable Entity | Validation failed |

**5xx — Server Errors**
| Code | Name | When to use |
|---|---|---|
| 500 | Internal Server Error | Unexpected server error |
| 503 | Service Unavailable | Server overloaded / DB down |

### Applying Codes in Express

\`\`\`js
// 201 Created
const user = await User.create(req.body)
res.status(201).json(user)

// 404 Not Found
const post = await Post.findById(req.params.id)
if (!post) return res.status(404).json({ error: 'Post not found' })

// 409 Conflict
const existing = await User.findOne({ email })
if (existing) return res.status(409).json({ error: 'Email already in use' })
\`\`\``,
  },

  {
    lessonId: 403, topicId: 4, order: 3, duration: '10 min', type: 'exercise',
    title: 'Building a RESTful Endpoint',
    keyPoints: ['Model → Controller → Router architecture', 'Full CRUD: GET, POST, PATCH, DELETE in one resource', 'Mounting routes on the Express app'],
    content: `## Building a RESTful Endpoint

Let's build a complete CRUD API for a \`posts\` resource.

### Model

\`\`\`js
// models/Post.js
import mongoose from 'mongoose'

const postSchema = new mongoose.Schema({
  title:   { type: String, required: true, trim: true },
  content: { type: String, required: true },
  author:  { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
}, { timestamps: true })

export default mongoose.model('Post', postSchema)
\`\`\`

### Controller

\`\`\`js
// controllers/postController.js
import Post from '../models/Post.js'

export const getPosts = async (req, res) => {
  const posts = await Post.find().sort({ createdAt: -1 }).select('-__v')
  res.json(posts)
}

export const getPost = async (req, res) => {
  const post = await Post.findById(req.params.id)
  if (!post) return res.status(404).json({ error: 'Post not found' })
  res.json(post)
}

export const createPost = async (req, res) => {
  const { title, content } = req.body
  const post = await Post.create({ title, content, author: req.user._id })
  res.status(201).json(post)
}

export const updatePost = async (req, res) => {
  const post = await Post.findByIdAndUpdate(
    req.params.id,
    { $set: req.body },
    { new: true, runValidators: true }
  )
  if (!post) return res.status(404).json({ error: 'Post not found' })
  res.json(post)
}

export const deletePost = async (req, res) => {
  const post = await Post.findByIdAndDelete(req.params.id)
  if (!post) return res.status(404).json({ error: 'Post not found' })
  res.status(204).send()
}
\`\`\`

### Routes

\`\`\`js
// routes/posts.js
import { Router } from 'express'
import { getPosts, getPost, createPost, updatePost, deletePost } from '../controllers/postController.js'

const router = Router()

router.get('/',     getPosts)
router.get('/:id',  getPost)
router.post('/',    createPost)
router.patch('/:id', updatePost)
router.delete('/:id', deletePost)

export default router
\`\`\`

\`\`\`js
// server.js
app.use('/api/posts', postRoutes)
\`\`\`

This gives you a complete, conventional REST API following all the patterns we covered.`,
  },

  // ── Topic 5: React Components & JSX ─────────────────────────────────
  {
    lessonId: 501, topicId: 5, order: 1, duration: '8 min', type: 'concept',
    title: 'Function Components',
    keyPoints: ['Components as plain JavaScript functions', 'Capital naming rule and single root element', 'Building the component tree through nesting'],
    content: `## Function Components

React builds UIs from **components** — reusable, self-contained pieces of UI that manage their own content and logic.

### The Simplest Component

\`\`\`jsx
function Hello() {
  return <h1>Hello, World!</h1>
}
\`\`\`

Rules:
- Component names **must** start with a capital letter (\`Hello\`, not \`hello\`)
- Must return a single root element (or a Fragment)
- Can return \`null\` to render nothing

### The Component Tree

Components nest inside each other to build complex UIs:

\`\`\`jsx
function App() {
  return (
    <div>
      <Header />
      <main>
        <Sidebar />
        <Dashboard />
      </main>
      <Footer />
    </div>
  )
}
\`\`\`

React builds a **component tree** from this. When state changes, only the affected subtree re-renders.

### Every Component is a Function

A React component is just a JavaScript function that:
1. Takes **props** as input (optional)
2. Returns **JSX** describing what to render

\`\`\`jsx
// These two are identical
function Button(props) {
  return <button>{props.label}</button>
}

const Button = (props) => <button>{props.label}</button>
\`\`\`

### Returning Multiple Elements

Use a Fragment to return multiple elements without a wrapper div:

\`\`\`jsx
function UserInfo() {
  return (
    <>
      <h2>Alice</h2>
      <p>Software Engineer</p>
    </>
  )
}
\`\`\`

### Component Files

Each component usually lives in its own file:

\`\`\`
src/
  components/
    Button/
      Button.jsx
      Button.module.scss
  pages/
    Dashboard/
      Dashboard.jsx
\`\`\``,
  },

  {
    lessonId: 502, topicId: 5, order: 2, duration: '8 min', type: 'reading',
    title: 'JSX Syntax & Rules',
    keyPoints: ['className, htmlFor and self-closing tag differences', 'Embedding expressions inside {} curly braces', 'Conditional rendering and mapping lists with keys'],
    content: `## JSX Syntax & Rules

JSX is a syntax extension for JavaScript that looks like HTML. It compiles to \`React.createElement()\` calls.

### Key Differences from HTML

| HTML | JSX |
|---|---|
| \`class="btn"\` | \`className="btn"\` |
| \`for="name"\` | \`htmlFor="name"\` |
| \`<br>\` | \`<br />\` (must self-close) |
| \`onclick="fn()"\` | \`onClick={fn}\` |
| \`style="color:red"\` | \`style={{ color: 'red' }}\` |

### Embedding Expressions

Use curly braces \`{}\` to embed any JavaScript expression:

\`\`\`jsx
const name = "Alice"
const score = 95

function Greeting() {
  return (
    <div>
      <h1>Hello, {name}!</h1>
      <p>Your score: {score > 90 ? '🏆 Excellent' : 'Good'}</p>
      <p>Doubled: {score * 2}</p>
    </div>
  )
}
\`\`\`

### Conditional Rendering

\`\`\`jsx
// Ternary (if/else)
{isLoading ? <Spinner /> : <Content />}

// Short-circuit (only show if true)
{error && <ErrorMessage text={error} />}

// Nothing (return null to render nothing)
if (!data) return null
\`\`\`

### Rendering Lists

\`\`\`jsx
const items = ['Apple', 'Banana', 'Cherry']

function FruitList() {
  return (
    <ul>
      {items.map((fruit, i) => (
        <li key={i}>{fruit}</li>  // key is required for lists!
      ))}
    </ul>
  )
}
\`\`\`

Always provide a unique \`key\` prop — React uses it to identify which items changed, added, or removed.

### One Root Element

JSX expressions must have a single root:

\`\`\`jsx
// ❌ Error — two roots
return <h1>Title</h1> <p>Body</p>

// ✅ Wrap in a div or Fragment
return <><h1>Title</h1><p>Body</p></>
\`\`\``,
  },

  {
    lessonId: 503, topicId: 5, order: 3, duration: '10 min', type: 'exercise',
    title: 'Props and Component Composition',
    keyPoints: ['Passing and destructuring props in child components', 'Props are read-only — use state to update', 'The children prop and composition pattern'],
    content: `## Props and Component Composition

**Props** (properties) are how you pass data into a component — like function arguments.

### Passing Props

\`\`\`jsx
// Passing props from parent
<Button label="Save" onClick={handleSave} disabled={false} />

// Receiving props in child
function Button({ label, onClick, disabled = false }) {
  return (
    <button onClick={onClick} disabled={disabled}>
      {label}
    </button>
  )
}
\`\`\`

### Props are Read-Only

A component must **never modify its own props**. If you need to update data, use state.

\`\`\`jsx
// ❌ Never do this
function Bad({ count }) {
  count = count + 1  // modifying props!
  return <p>{count}</p>
}

// ✅ Use state instead
function Good({ initialCount }) {
  const [count, setCount] = useState(initialCount)
  return <button onClick={() => setCount(c => c + 1)}>{count}</button>
}
\`\`\`

### The children Prop

Anything placed between a component's opening and closing tags is passed as \`children\`:

\`\`\`jsx
function Card({ title, children }) {
  return (
    <div className="card">
      <h3>{title}</h3>
      <div>{children}</div>
    </div>
  )
}

// Usage
<Card title="My Profile">
  <p>Name: Alice</p>
  <p>Email: alice@example.com</p>
</Card>
\`\`\`

### Component Composition

Build complex UIs by composing small, focused components:

\`\`\`jsx
function UserCard({ user }) {
  return (
    <Card title={user.name}>
      <Avatar src={user.picture} alt={user.name} />
      <Badge type={user.role} />
      <p>{user.bio}</p>
      <Button label="View Profile" onClick={() => navigate(\`/users/\${user.id}\`)} />
    </Card>
  )
}
\`\`\`

This pattern keeps each component small, testable, and reusable.`,
  },

  // ── Topic 6: Hooks ────────────────────────────────────────────────────
  {
    lessonId: 601, topicId: 6, order: 1, duration: '10 min', type: 'exercise',
    title: 'useState Hook',
    keyPoints: ['useState syntax: value, setter, initial value', 'Functional updates for safe state changes', 'Updating state with objects and arrays'],
    content: `## useState Hook

\`useState\` lets function components hold and update **local state**.

### Basic Syntax

\`\`\`jsx
import { useState } from 'react'

const [value, setValue] = useState(initialValue)
// value   → current state
// setValue → function to update it
// initialValue → starting value (only used on first render)
\`\`\`

### Simple Counter

\`\`\`jsx
function Counter() {
  const [count, setCount] = useState(0)

  return (
    <div>
      <p>Count: {count}</p>
      <button onClick={() => setCount(count + 1)}>+</button>
      <button onClick={() => setCount(count - 1)}>-</button>
      <button onClick={() => setCount(0)}>Reset</button>
    </div>
  )
}
\`\`\`

### Functional Updates (Preferred for Counters)

When the new state depends on the previous, use the functional form:

\`\`\`jsx
// ✅ Safe — always reads latest state
setCount(prev => prev + 1)

// ❌ Can be stale in async contexts
setCount(count + 1)
\`\`\`

### State with Objects

\`\`\`jsx
const [form, setForm] = useState({ name: '', email: '' })

// ✅ Spread to preserve other fields
const handleChange = (e) => {
  setForm(prev => ({ ...prev, [e.target.name]: e.target.value }))
}

// ❌ This replaces the whole state!
setForm({ name: 'Alice' })  // email is now gone
\`\`\`

### State with Arrays

\`\`\`jsx
const [items, setItems] = useState([])

// Add
setItems(prev => [...prev, newItem])

// Remove
setItems(prev => prev.filter(item => item.id !== targetId))

// Update
setItems(prev => prev.map(item => item.id === targetId ? { ...item, done: true } : item))
\`\`\`

**Key rule:** Never mutate state directly — always create a new value.`,
  },

  {
    lessonId: 602, topicId: 6, order: 2, duration: '12 min', type: 'reading',
    title: 'useEffect Hook',
    keyPoints: ['Dependency array controls when the effect runs', 'Fetching data on mount with an empty []', 'Cleanup functions to prevent memory leaks'],
    content: `## useEffect Hook

\`useEffect\` lets you run **side effects** — code that interacts with things outside React (APIs, timers, subscriptions, the DOM).

### Syntax

\`\`\`jsx
useEffect(() => {
  // side effect code here

  return () => {
    // cleanup (optional)
  }
}, [dependency1, dependency2])
\`\`\`

### The Dependency Array

| Dependency array | When it runs |
|---|---|
| Omitted | After every render |
| \`[]\` (empty) | Only on mount (once) |
| \`[a, b]\` | When \`a\` or \`b\` changes |

### Fetching Data on Mount

\`\`\`jsx
function UserList() {
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/users')
      .then(res => res.json())
      .then(data => setUsers(data))
      .finally(() => setLoading(false))
  }, [])  // [] = only fetch once on mount

  if (loading) return <p>Loading...</p>
  return <ul>{users.map(u => <li key={u.id}>{u.name}</li>)}</ul>
}
\`\`\`

### Re-fetching When a Dependency Changes

\`\`\`jsx
function Posts({ userId }) {
  const [posts, setPosts] = useState([])

  useEffect(() => {
    setPosts([])
    fetch(\`/api/users/\${userId}/posts\`)
      .then(res => res.json())
      .then(setPosts)
  }, [userId])  // re-runs whenever userId changes

  return <PostList posts={posts} />
}
\`\`\`

### Cleanup — Preventing Memory Leaks

\`\`\`jsx
useEffect(() => {
  const timer = setInterval(() => setTick(t => t + 1), 1000)

  return () => clearInterval(timer)  // cleanup on unmount
}, [])
\`\`\`

### React StrictMode Double Invocation

In development, React StrictMode intentionally runs effects **twice** to help detect side effects. This is normal — it only happens in development, not production.`,
  },

  {
    lessonId: 603, topicId: 6, order: 3, duration: '8 min', type: 'concept',
    title: 'Custom Hooks',
    keyPoints: ['Naming rule: must start with use', 'Extracting and sharing stateful logic', 'Rules of Hooks — top level, React functions only'],
    content: `## Custom Hooks

Custom hooks let you extract and reuse stateful logic across components.

### What Makes a Custom Hook?

A custom hook is a JavaScript function whose name starts with **\`use\`** and that calls other hooks inside it.

### Example: useFetch

\`\`\`jsx
import { useState, useEffect } from 'react'

function useFetch(url) {
  const [data, setData]       = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError]     = useState(null)

  useEffect(() => {
    setLoading(true)
    setError(null)

    fetch(url)
      .then(res => {
        if (!res.ok) throw new Error(\`HTTP \${res.status}\`)
        return res.json()
      })
      .then(setData)
      .catch(setError)
      .finally(() => setLoading(false))
  }, [url])

  return { data, loading, error }
}
\`\`\`

Usage:

\`\`\`jsx
function UserProfile({ id }) {
  const { data: user, loading, error } = useFetch(\`/api/users/\${id}\`)

  if (loading) return <Spinner />
  if (error)   return <p>Error: {error.message}</p>
  return <p>{user.name}</p>
}
\`\`\`

### Rules of Hooks (applies to custom hooks too)

1. **Only call hooks at the top level** — not inside loops, conditions, or nested functions
2. **Only call hooks from React functions** — not regular JS functions

\`\`\`jsx
// ❌ Breaking rule 1 — conditional hook
if (isLoggedIn) {
  const [data, setData] = useState(null)  // Error!
}

// ✅ Condition inside the hook is fine
const [data, setData] = useState(null)
if (!isLoggedIn) return null
\`\`\`

### Other Common Custom Hooks

- \`useLocalStorage(key, defaultValue)\` — sync state with localStorage
- \`useDebounce(value, delay)\` — debounce a rapidly-changing value
- \`useWindowSize()\` — track window dimensions
- \`useClickOutside(ref, handler)\` — detect clicks outside an element`,
  },

  // ── Topic 7: React Router ────────────────────────────────────────────
  {
    lessonId: 701, topicId: 7, order: 1, duration: '8 min', type: 'exercise',
    title: 'Setting Up React Router',
    keyPoints: ['BrowserRouter wraps the whole app', 'Routes and Route define path-to-component mapping', 'Nested routes and the Outlet component'],
    content: `## Setting Up React Router

React Router v6 enables **client-side routing** — navigating between pages without full page reloads.

### Install

\`\`\`bash
npm install react-router-dom
\`\`\`

### Wrap with BrowserRouter

\`\`\`jsx
// main.jsx
import { BrowserRouter } from 'react-router-dom'
import App from './App'

createRoot(document.getElementById('root')).render(
  <BrowserRouter>
    <App />
  </BrowserRouter>
)
\`\`\`

### Define Routes in App.jsx

\`\`\`jsx
import { Routes, Route } from 'react-router-dom'
import Home from './pages/Home'
import About from './pages/About'
import NotFound from './pages/NotFound'

function App() {
  return (
    <Routes>
      <Route path="/"         element={<Home />} />
      <Route path="/about"    element={<About />} />
      <Route path="/products" element={<Products />} />
      <Route path="*"         element={<NotFound />} />
    </Routes>
  )
}
\`\`\`

### How It Works

- \`BrowserRouter\` uses the **HTML5 History API** (\`pushState\`) to keep the UI in sync with the URL
- \`Routes\` renders the first \`Route\` whose \`path\` matches the current URL
- \`path="*"\` is a catch-all (404 page)

### Nested Routes with Layouts

\`\`\`jsx
function App() {
  return (
    <Routes>
      <Route path="/" element={<Layout />}>
        <Route index       element={<Home />} />
        <Route path="about" element={<About />} />
      </Route>
    </Routes>
  )
}

function Layout() {
  return (
    <>
      <Navbar />
      <Outlet />  {/* ← child routes render here */}
      <Footer />
    </>
  )
}
\`\`\``,
  },

  {
    lessonId: 702, topicId: 7, order: 2, duration: '8 min', type: 'reading',
    title: 'Routes, Links and Navigation',
    keyPoints: ['Link vs <a> — client-side vs full page reload', 'NavLink for active state styling', 'useNavigate for programmatic redirects'],
    content: `## Routes, Links and Navigation

### Link — Client-Side Navigation

Use \`Link\` instead of \`<a href="...">\` to navigate without a page reload:

\`\`\`jsx
import { Link } from 'react-router-dom'

function Navbar() {
  return (
    <nav>
      <Link to="/">Home</Link>
      <Link to="/about">About</Link>
      <Link to="/dashboard">Dashboard</Link>
    </nav>
  )
}
\`\`\`

### NavLink — Active Styling

\`NavLink\` adds an \`active\` class (or custom logic) when the link matches the current URL:

\`\`\`jsx
import { NavLink } from 'react-router-dom'

<NavLink
  to="/dashboard"
  className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}
>
  Dashboard
</NavLink>
\`\`\`

### Navigate — Programmatic Redirect

For redirect-on-condition (e.g. after login):

\`\`\`jsx
import { Navigate } from 'react-router-dom'

function ProtectedPage() {
  if (!isLoggedIn) return <Navigate to="/login" replace />
  return <Dashboard />
}
\`\`\`

\`replace\` removes the current entry from history (back button won't go back to this page).

### useNavigate — Imperative Navigation

For navigating after an action (e.g. form submit):

\`\`\`jsx
import { useNavigate } from 'react-router-dom'

function LoginForm() {
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    await login(credentials)
    navigate('/dashboard')          // push to history
    // navigate(-1)                 // go back one step
    // navigate('/login', { replace: true }) // replace current entry
  }
}
\`\`\``,
  },

  {
    lessonId: 703, topicId: 7, order: 3, duration: '10 min', type: 'exercise',
    title: 'URL Params and useParams',
    keyPoints: ['Dynamic :param segments in route paths', 'useParams to read URL parameters as strings', 'useSearchParams for ?key=value query strings'],
    content: `## URL Params and useParams

### Dynamic Routes with :param

\`\`\`jsx
// routes
<Route path="/users/:userId" element={<UserProfile />} />
<Route path="/posts/:postId/comments/:commentId" element={<Comment />} />
\`\`\`

### useParams — Reading URL Parameters

\`\`\`jsx
import { useParams } from 'react-router-dom'

function UserProfile() {
  const { userId } = useParams()  // extracted from URL

  const [user, setUser] = useState(null)

  useEffect(() => {
    fetch(\`/api/users/\${userId}\`)
      .then(res => res.json())
      .then(setUser)
  }, [userId])  // re-fetch if userId changes

  return <div>{user?.name}</div>
}
// URL: /users/42 → userId = "42"
\`\`\`

**Note:** params are always **strings** — convert numbers with \`Number(userId)\`.

### useSearchParams — Query String (?key=value)

\`\`\`jsx
import { useSearchParams } from 'react-router-dom'

function ProductList() {
  const [searchParams, setSearchParams] = useSearchParams()
  const category = searchParams.get('category') || 'all'
  const page     = Number(searchParams.get('page')) || 1

  // Update URL without navigation
  const setCategory = (cat) => {
    setSearchParams({ category: cat, page: 1 })
  }

  return (
    <div>
      <button onClick={() => setCategory('laptops')}>Laptops</button>
      {/* URL becomes: /products?category=laptops&page=1 */}
    </div>
  )
}
\`\`\`

### Passing State via Navigation

\`\`\`jsx
// In parent
navigate('/product/42', { state: { fromCart: true } })

// In target component
import { useLocation } from 'react-router-dom'

function ProductPage() {
  const location = useLocation()
  const fromCart = location.state?.fromCart
}
\`\`\``,
  },

  // ── Topic 8: Node.js & The Event Loop ────────────────────────────────
  {
    lessonId: 801, topicId: 8, order: 1, duration: '8 min', type: 'concept',
    title: 'What is Node.js?',
    keyPoints: ['Single-threaded, non-blocking runtime on V8', 'What Node excels at vs what to avoid', 'npm, package.json scripts and ESM vs CommonJS'],
    content: `## What is Node.js?

Node.js is a **JavaScript runtime** built on Chrome's V8 engine that lets you run JavaScript outside the browser — on servers, scripts, and CLIs.

### Key Characteristics

- **Single-threaded** — one JavaScript thread handles all requests
- **Event-driven** — uses events and callbacks to handle async operations
- **Non-blocking I/O** — doesn't wait for file reads or DB queries; continues executing other code
- **Fast** — V8 compiles JavaScript to native machine code

### What Node is Good At

| Good fit | Poor fit |
|---|---|
| APIs and web servers | CPU-heavy computation |
| Real-time apps (chat, live updates) | Image/video processing |
| Microservices | Heavy ML workloads |
| CLI tools | |
| Serverless functions | |

### npm — Node Package Manager

Node comes with npm, giving you access to 2 million+ packages:

\`\`\`bash
npm install express     # install a package
npm install -D nodemon  # dev dependency
npm run dev             # run a script from package.json
\`\`\`

### package.json

\`\`\`json
{
  "name": "my-app",
  "type": "module",
  "scripts": {
    "start": "node server.js",
    "dev":   "nodemon server.js"
  },
  "dependencies": {
    "express": "^4.21.0"
  }
}
\`\`\`

### ESM vs CommonJS

\`\`\`js
// CommonJS (older, still common)
const express = require('express')
module.exports = router

// ESM (modern, use "type": "module" in package.json)
import express from 'express'
export default router
\`\`\``,
  },

  {
    lessonId: 802, topicId: 8, order: 2, duration: '12 min', type: 'reading',
    title: 'The Event Loop Explained',
    keyPoints: ['Call stack, libuv thread pool and the task queue', 'Microtasks (Promises) run before timers', 'Why blocking the event loop freezes the server'],
    content: `## The Event Loop Explained

The event loop is the heart of Node.js — it's what makes non-blocking I/O possible with a single thread.

### The Problem It Solves

In a traditional server (e.g. Apache), each request gets its own thread. Creating thousands of threads is expensive. Node.js uses a single thread + the event loop to handle thousands of concurrent connections efficiently.

### How It Works

\`\`\`
  ┌────────────────────────────┐
  │      Your JS Code          │
  │   (Call Stack)             │ ← runs synchronously, one at a time
  └──────────────┬─────────────┘
                 │ async operations (I/O, timers, network)
  ┌──────────────▼─────────────┐
  │      libuv (C++ layer)     │ ← handles OS I/O in thread pool
  └──────────────┬─────────────┘
                 │ when done, adds callback to queue
  ┌──────────────▼─────────────┐
  │       Event Queue          │ ← pending callbacks
  └──────────────┬─────────────┘
                 │ event loop picks up callback when call stack is empty
  ┌──────────────▼─────────────┐
  │      Call Stack (again)    │
  └────────────────────────────┘
\`\`\`

### Sync vs Async

\`\`\`js
console.log('1 - sync')

setTimeout(() => console.log('3 - timer callback'), 0)

Promise.resolve().then(() => console.log('2 - microtask'))

console.log('4 - sync')

// Output: 1 → 4 → 2 → 3
// Microtasks (Promises) run before timers
\`\`\`

### Why Non-Blocking Matters

\`\`\`js
// ❌ Blocking — freezes the entire server
const data = fs.readFileSync('big-file.txt')  // waits here

// ✅ Non-blocking — continues serving other requests
fs.readFile('big-file.txt', (err, data) => {
  // called when file is ready
})
// server continues here immediately
\`\`\`

### async/await Under the Hood

\`async/await\` is **syntactic sugar** over Promises, which are built on the event loop:

\`\`\`js
// These are equivalent
async function getData() {
  const data = await fetch('/api/users')
  return data.json()
}

function getData() {
  return fetch('/api/users').then(data => data.json())
}
\`\`\``,
  },

  {
    lessonId: 803, topicId: 8, order: 3, duration: '10 min', type: 'exercise',
    title: 'Modules and the File System',
    keyPoints: ['ES Modules import/export (must include .js extension)', 'fs/promises for async file read and write', 'Recreating __dirname in ES module context'],
    content: `## Modules and the File System

### ES Modules in Node.js

Add \`"type": "module"\` to \`package.json\` to use ES module syntax:

\`\`\`js
// math.js — named exports
export const add = (a, b) => a + b
export const PI = 3.14159

// app.js — importing
import { add, PI } from './math.js'  // must include .js extension in Node ESM!
import express from 'express'        // bare specifier for node_modules
\`\`\`

### The fs Module — Reading Files

\`\`\`js
import { readFile, writeFile, readdir } from 'fs/promises'

// Read a file
const content = await readFile('./data.json', 'utf-8')
const data = JSON.parse(content)

// Write a file
await writeFile('./output.json', JSON.stringify(data, null, 2), 'utf-8')

// List directory contents
const files = await readdir('./src')
console.log(files)  // ['App.jsx', 'main.jsx', ...]
\`\`\`

### The path Module

\`\`\`js
import { join, dirname, extname, basename } from 'path'
import { fileURLToPath } from 'url'

// In ESM, __dirname isn't available — recreate it:
const __filename = fileURLToPath(import.meta.url)
const __dirname  = dirname(__filename)

const configPath = join(__dirname, 'config', 'app.json')
// → /home/user/project/config/app.json

console.log(extname('server.js'))     // '.js'
console.log(basename('/path/to/file.txt'))  // 'file.txt'
\`\`\`

### Environment Variables

\`\`\`js
import 'dotenv/config'

const PORT = process.env.PORT || 3000
const isProduction = process.env.NODE_ENV === 'production'

// process.argv — CLI arguments
// node server.js --port 8080
console.log(process.argv)  // ['node', 'server.js', '--port', '8080']
\`\`\``,
  },

  // ── Topic 9: Authentication with JWT ────────────────────────────────
  {
    lessonId: 901, topicId: 9, order: 1, duration: '8 min', type: 'concept',
    title: 'What is JWT?',
    keyPoints: ['Header, payload and signature — three-part structure', 'Stateless auth: no DB lookup on each request', 'JWT vs sessions — scalability trade-offs'],
    content: `## What is JWT?

A **JSON Web Token (JWT)** is a compact, self-contained token used to securely transmit information between parties. It's the most common way to handle authentication in REST APIs.

### Structure

A JWT looks like this:

\`\`\`
eyJhbGciOiJSUzI1NiJ9.eyJzdWIiOiJ1c2VyXzEyMyJ9.signature
\`\`\`

Three parts separated by dots: **header.payload.signature**

**Header** — algorithm and token type:
\`\`\`json
{ "alg": "HS256", "typ": "JWT" }
\`\`\`

**Payload** — claims (data about the user):
\`\`\`json
{
  "sub": "user_123",
  "email": "alice@example.com",
  "role": "admin",
  "iat": 1704067200,
  "exp": 1704153600
}
\`\`\`

**Signature** — HMAC or RSA signature that proves the token wasn't tampered with.

### How JWT Auth Works

\`\`\`
1. User logs in (POST /auth/login with email + password)
2. Server verifies credentials, creates a JWT signed with a secret key
3. Server returns the JWT to the client
4. Client stores the JWT (localStorage or httpOnly cookie)
5. Client sends the JWT in every subsequent request:
   Authorization: Bearer <token>
6. Server verifies the signature on each request — no DB lookup needed!
\`\`\`

### JWT vs Sessions

| | JWT | Sessions |
|---|---|---|
| Storage | Client-side | Server-side (DB/Redis) |
| Scalability | Stateless — scales easily | Requires shared session store |
| Revocation | Hard (until expiry) | Easy (delete from DB) |
| Size | Larger (token in every request) | Small (just session ID) |`,
  },

  {
    lessonId: 902, topicId: 9, order: 2, duration: '10 min', type: 'exercise',
    title: 'Creating and Verifying JWTs',
    keyPoints: ['jwt.sign() with payload, secret and expiry', 'jwt.verify() and handling expired/invalid tokens', 'bcryptjs for hashing and comparing passwords'],
    content: `## Creating and Verifying JWTs

### Install jsonwebtoken

\`\`\`bash
npm install jsonwebtoken bcryptjs
\`\`\`

### Signing a Token

\`\`\`js
import jwt from 'jsonwebtoken'

const SECRET = process.env.JWT_SECRET  // keep this secret and long!

function createToken(userId) {
  return jwt.sign(
    { sub: userId, role: 'user' },  // payload
    SECRET,                          // secret key
    { expiresIn: '7d' }             // options
  )
}

// In your login route:
const token = createToken(user._id)
res.json({ token, user: { id: user._id, name: user.name } })
\`\`\`

### Verifying a Token

\`\`\`js
function verifyToken(token) {
  try {
    const decoded = jwt.verify(token, SECRET)
    return decoded  // { sub: 'user_123', role: 'user', iat: ..., exp: ... }
  } catch (err) {
    // TokenExpiredError, JsonWebTokenError
    return null
  }
}
\`\`\`

### Password Hashing with bcryptjs

Never store plain-text passwords:

\`\`\`js
import bcrypt from 'bcryptjs'

// Hashing (on register)
const SALT_ROUNDS = 12
const hashedPassword = await bcrypt.hash(plainPassword, SALT_ROUNDS)
await User.create({ email, password: hashedPassword })

// Comparing (on login)
const isMatch = await bcrypt.compare(plainPassword, user.password)
if (!isMatch) return res.status(401).json({ error: 'Invalid credentials' })
\`\`\`

### Token Expiry and Refresh

Short-lived access tokens + long-lived refresh tokens:

\`\`\`js
const accessToken  = jwt.sign({ sub: userId }, SECRET, { expiresIn: '15m' })
const refreshToken = jwt.sign({ sub: userId }, REFRESH_SECRET, { expiresIn: '30d' })

// Store refreshToken in httpOnly cookie or DB
// When accessToken expires, use refreshToken to get a new one
\`\`\``,
  },

  {
    lessonId: 903, topicId: 9, order: 3, duration: '10 min', type: 'reading',
    title: 'Protecting Routes with Middleware',
    keyPoints: ['requireAuth middleware reads the Bearer token', 'Apply to single routes or entire routers', 'Role-based access control with requireRole()'],
    content: `## Protecting Routes with Middleware

In a REST API, you protect routes by verifying the JWT in a middleware function before the route handler runs.

### Auth Middleware

\`\`\`js
// middleware/auth.js
import jwt from 'jsonwebtoken'

export const requireAuth = (req, res, next) => {
  // 1. Extract token from Authorization header
  const authHeader = req.headers.authorization
  if (!authHeader?.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'No token provided' })
  }

  const token = authHeader.split(' ')[1]

  // 2. Verify token
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET)
    req.user = decoded  // attach user to request
    next()
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      return res.status(401).json({ error: 'Token expired' })
    }
    return res.status(401).json({ error: 'Invalid token' })
  }
}
\`\`\`

### Applying to Routes

\`\`\`js
// Protect a single route
app.get('/profile', requireAuth, getProfile)

// Protect a router (all routes)
import { requireAuth } from './middleware/auth.js'

router.use(requireAuth)          // all routes below require auth
router.get('/me',      getMe)
router.patch('/me',    updateMe)
router.delete('/me',   deleteMe)
\`\`\`

### Role-Based Access Control

\`\`\`js
const requireRole = (role) => (req, res, next) => {
  if (req.user?.role !== role) {
    return res.status(403).json({ error: 'Insufficient permissions' })
  }
  next()
}

// Only admins can access this
router.delete('/users/:id', requireAuth, requireRole('admin'), deleteUser)
\`\`\`

### Frontend: Sending the Token

\`\`\`js
// Every API request includes the token
const res = await fetch('/api/profile', {
  headers: {
    'Authorization': \`Bearer \${localStorage.getItem('token')}\`
  }
})
\`\`\`

Using Axios:
\`\`\`js
axios.defaults.headers.common['Authorization'] = \`Bearer \${token}\`
\`\`\``,
  },
]

async function seedLessons() {
  await mongoose.connect(MONGO_URI)
  console.log('Connected to MongoDB')

  let upserted = 0
  for (const lesson of lessons) {
    await LessonContent.findOneAndUpdate(
      { lessonId: lesson.lessonId },
      lesson,
      { upsert: true, new: true }
    )
    upserted++
    process.stdout.write(`\r  Seeded ${upserted}/${lessons.length} lessons...`)
  }

  console.log(`\nDone — ${upserted} lessons upserted.`)
  await mongoose.disconnect()
}

seedLessons().catch((err) => {
  console.error('Seed failed:', err.message)
  process.exit(1)
})
