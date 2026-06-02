import express from 'express';
import dotenv from 'dotenv';
import connectDB from './config/db.js';

import authRouter from './routes/auth.route.js';
import profileRouter from './routes/profile.route.js';

dotenv.config();
const PORT = process.env.PORT || 3000;
const app = express();

app.use(express.json());
app.use('/auth', authRouter);
app.use('/profile', profileRouter);

const initServer = async () => {
    try {
        await connectDB();
        app.listen(PORT, () => {
            console.log(`Server is running on port: ${PORT}`);
        });
    }
    catch(error) {
        console.error('Error initializing server:', error.message);
        process.exit(1);
    }
}

initServer();