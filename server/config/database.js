const { Sequelize } = require('sequelize');
require('dotenv').config();

let sequelize;

// Opsi 1: Menggunakan Connection String (DATABASE_URL) - Paling Mudah & Direkomendasikan
if (process.env.DATABASE_URL) {
    sequelize = new Sequelize(process.env.DATABASE_URL, {
        dialect: 'postgres',
        protocol: 'postgres',
        logging: false,
        timezone: '+07:00',
        dialectOptions: {
            ssl: {
                require: true,
                rejectUnauthorized: false // Penting untuk Supabase Transaction Pooler (port 6543)
            }
        }
    });
} 
// Opsi 2: Menggunakan Parameter Terpisah
else {
    sequelize = new Sequelize(
        process.env.DB_NAME,
        process.env.DB_USER,
        process.env.DB_PASS,
        {
            host: process.env.DB_HOST,
            port: process.env.DB_PORT || 5432,
            dialect: 'postgres',
            logging: false,
            timezone: '+07:00',
            dialectOptions: process.env.DB_SSL === 'true' ? {
                ssl: {
                    require: true,
                    rejectUnauthorized: false
                }
            } : {}
        }
    );
}

module.exports = sequelize;
