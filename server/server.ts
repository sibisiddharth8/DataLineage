import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { connectDB } from './src/config/neo4j';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

import attributeRoutes from './src/routes/attributeRoutes';
import lineageRoutes from './src/routes/lineageRoutes';

app.get('/health', (req, res) => {
    res.status(200).json({ status: 'OK', message: 'Server is running' });
});

// Mount Routes
app.use('/api/attributes', attributeRoutes);
app.use('/api/lineage', lineageRoutes);

const startServer = async () => {
    await connectDB();

    app.listen(PORT, () => {
        console.log(`🚀 Server running on port ${PORT}`);
    });
};

startServer();