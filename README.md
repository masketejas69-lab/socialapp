# VibeNet - Full-Stack Social Media Web Application

VibeNet is a full-stack social media application styled similarly to Instagram. It features a responsive light/dark interface, left-hand sidebar navigation, user profiles, image grids, and direct comment/like options.

## Features
* **Authentication**: User sign up and login using JWT.
* **Feed Page**: A centralized timeline showing posts of followed users, complete with a create post interface, like/comment counts, and direct interaction.
* **User Search**: A slide-out panel allowing real-time, debounced query of other registered accounts.
* **Instagram Aesthetics**: Styled with a left sidebar navigation on desktop, clean circular profile headers, and an image/text post grid.
* **User Profiles**: View statistics (followers, following, posts count), follow/unfollow other users, and edit bios or avatars directly.
* **Theme Switching**: Natively adjusts colors based on system light or dark preferences.
* **Interaction**: Supports liking/unliking posts and adding or deleting comments.

---

## Technology Stack
* **Frontend**: React.js, Vite, Axios, React Router Dom (v6), Vanilla CSS
* **Backend**: Node.js, Express.js, Mongoose (MongoDB)
* **Authentication**: JSON Web Token (JWT) & bcryptjs (password hashing)

---

## Folder Structure

```
social-app/
├── client/                 # React Frontend
│   ├── src/
│   │   ├── components/    # Reusable UI Components (e.g. PostCard)
│   │   ├── context/       # Auth state management
│   │   ├── pages/         # Page Views (Feed, Profile, Login, Signup)
│   │   ├── api.js         # Axios interceptor config
│   │   ├── index.css      # Core styles & dark theme custom variables
│   │   └── main.jsx       # React entry point
│   ├── package.json
│   └── vite.config.js
│
└── server/                 # Node.js Express Backend
    ├── controllers/        # Request handlers (auth, post, comment, user)
    ├── middleware/         # Auth verification middleware
    ├── models/             # Mongoose schemas (User, Post, Comment)
    ├── routes/             # REST endpoints definition
    ├── .env                # Port, Mongo URI, and JWT Secret variables
    ├── server.js           # Server initializer
    └── package.json
```

---

## Installation & Running

### Prerequisites
* [Node.js](https://nodejs.org/) installed on your machine.
* A running MongoDB database (local or MongoDB Atlas).

### Backend Setup
1. Open a terminal and navigate to the server folder:
   ```bash
   cd server
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create a `.env` file in the `server/` directory and configure the environment variables:
   ```env
   PORT=5000
   MONGO_URI=your_mongodb_connection_uri
   JWT_SECRET=your_jwt_secret_key
   ```
4. Start the development server:
   ```bash
   npm run dev
   ```

### Frontend Setup
1. Open a separate terminal and navigate to the client folder:
   ```bash
   cd client
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Run the client development server:
   ```bash
   npm run dev
   ```
4. Open [http://localhost:5173](http://localhost:5173) in your browser.

---

## API Endpoints

### Auth Routes
* `POST /api/auth/signup` - Register a new user account.
* `POST /api/auth/login` - Login to an existing account and obtain JWT token.

### User Routes
* `GET /api/users` - Fetch user recommendations.
* `GET /api/users/search?q=query` - Query users by username.
* `GET /api/users/:id` - Fetch user profile details.
* `PUT /api/users/update` - Update currently logged-in user's profile info (bio, profilePic).
* `POST /api/users/follow/:id` - Follow or unfollow a user.

### Post Routes
* `POST /api/posts/create` - Publish a new text/image post.
* `GET /api/posts/feed` - Fetch timeline feed of posts.
* `GET /api/posts/user/:id` - Fetch posts written by a specific user.
* `DELETE /api/posts/:id` - Delete a specific post (owner only).
* `POST /api/posts/like/:id` - Like or unlike a specific post.

### Comment Routes
* `POST /api/comments/:postId` - Comment on a specific post.
* `GET /api/comments/:postId` - Fetch all comments on a post.
* `DELETE /api/comments/:id` - Delete a comment (owner only).
