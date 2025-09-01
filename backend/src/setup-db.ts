import mysql from 'mysql2/promise';
import fs from 'fs';
import path from 'path';

async function setupDatabase() {
  let connection;
  
  try {
    // First connect without specifying database
    console.log('🔌 Connecting to XAMPP MySQL...');
    connection = await mysql.createConnection({
      host: 'localhost',
      port: 3306,
      user: 'root',
      password: '' // XAMPP default
    });
    
    console.log('✅ Connected to MySQL successfully!');
    
    // Create database
    console.log('🏗️  Creating property_rental database...');
    await connection.execute('CREATE DATABASE IF NOT EXISTS property_rental');
    console.log('✅ Database created!');
    
    // Switch to the new database
    await connection.execute('USE property_rental');
    
    // Read and execute schema
    console.log('📊 Setting up tables...');
    const schemaPath = path.join(__dirname, '../../database/mysql-schema.sql');
    const schema = fs.readFileSync(schemaPath, 'utf8');
    
    // Split and execute each statement
    const statements = schema.split(';').filter(stmt => stmt.trim());
    
    for (const statement of statements) {
      if (statement.trim()) {
        await connection.execute(statement);
      }
    }
    
    console.log('✅ All tables created successfully!');
    console.log('🎉 Database setup complete!');
    
    // Test the connection
    const [rows] = await connection.execute('SHOW TABLES');
    console.log('📋 Tables created:', Array.isArray(rows) ? rows.map((row: any) => Object.values(row)[0]) : 'Unknown');
    
  } catch (error) {
    console.error('❌ Setup failed:', error);
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

setupDatabase();
