import neo4j from 'neo4j-driver';
import dotenv from 'dotenv';

dotenv.config();

const URI = process.env.NEO4J_URI || '';
const USER = process.env.NEO4J_USERNAME || '';
const PASSWORD = process.env.NEO4J_PASSWORD || '';

export const driver = neo4j.driver(
    URI,
    neo4j.auth.basic(USER, PASSWORD),
    { maxConnectionPoolSize: 50 }
);

export const connectDB = async () => {
    try {
        await driver.verifyConnectivity();
        console.log('✅ Successfully connected to Neo4j database');
    } catch (error) {
        console.error('❌ Failed to connect to Neo4j database', error);
        process.exit(1);
    }
};
