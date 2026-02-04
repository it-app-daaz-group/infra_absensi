const { Client } = require('pg');
require('dotenv').config();

console.log('Testing DIRECT connection with:');
const config = {
    host: 'db.ironxlubprvgjlzuuvjc.supabase.co',
    port: 5432,
    user: 'postgres',
    password: process.env.DB_PASS,
    database: 'postgres',
    ssl: { rejectUnauthorized: false }
};
console.log(config);

const client = new Client(config);

client.connect()
    .then(() => {
        console.log('✅ Connection SUCCESS!');
        return client.end();
    })
    .catch(err => {
        console.error('❌ Connection FAILED:', err.message);
        if (err.code) console.error('Error Code:', err.code);
    });
