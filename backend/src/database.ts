import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

export class Database {
  private static connection: mysql.Connection;

  static async connect() {
    try {
      this.connection = await mysql.createConnection({
        host: 'localhost',
        port: 3306,
        user: 'root',
        password: '',
        database: 'property_rental'
      });
      
      console.log('✅ Connected to MySQL database successfully!');
      return this.connection;
    } catch (error) {
      console.error('❌ Database connection failed:', error);
      throw error;
    }
  }

  static async query(sql: string, params?: any[]) {
    if (!this.connection) {
      await this.connect();
    }
    return await this.connection.execute(sql, params);
  }

  static async close() {
    if (this.connection) {
      await this.connection.end();
    }
  }
}

export default Database;
