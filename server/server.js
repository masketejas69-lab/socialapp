const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const authRoutes = require('./routes/authRoutes');
const userRoutes = require('./routes/userRoutes'); 
const postRoutes = require('./routes/postRoutes'); 
const commentRoutes = require('./routes/commentRoutes');
require('dotenv').config();

const app = express();

app.use(cors());
app.use(express.json());
  
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);  
app.use('/api/posts', postRoutes);
app.use('/api/comments', commentRoutes);

mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('MongoDB connected successfully'))
  .catch((err) => console.log('MongoDB connection error:', err));

app.get('/', (req, res) => {
  res.send('Server is running fine');
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
