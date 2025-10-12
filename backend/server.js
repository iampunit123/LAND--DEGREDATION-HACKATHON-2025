const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const connectDB = require('./config/db');
const reportRoutes = require('./routes/reportRoutes');
const userRoutes = require('./routes/userRoutes');
const authRoutes = require('./routes/authRoutes');


dotenv.config();
const app = express();

connectDB();

app.use(cors({
    origin: [
       
       
    'http://localhost:8000',
    'http://localhost:5500', 
    'https://land-degredation.netlify.app', 
    'https://land-degredation-hackathon-2025.onrender.com' 
  ],
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH']
}));

app.use(express.json());
app.use('/uploads', express.static('uploads')); // serve uploaded images


app.use('/api/reports', reportRoutes);
app.use('/api/users', userRoutes);
app.use('/api/auth', authRoutes);


app.get("/", (req, res) => {
    res.send("API Server for Express JS is up and running....");
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
