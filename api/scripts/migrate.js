#!/usr/bin/env node

/**
 * Database Migration Script for MICHIBIKI Healthcare System
 * 
 * This script handles database migrations in the correct order.
 * It supports both up (apply) and down (rollback) migrations.
 * 
 * Usage:
 *   npm run migrate              # Apply all pending migrations
 *   npm run migrate up           # Apply all pending migrations
 *   npm run migrate down         # Rollback last migration
 *   npm run migrate status       # Show migration status
 *   npm run migrate reset        # Reset database (development only)
 */

const fs = require('fs').promises;
const path = require('path');
const { Pool } = require('pg');

// Database configuration from environment variables
const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5432'),
  database: process.env.DB_NAME || 'michibiki_dev',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || 'postgres',
  ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false,
};

const MIGRATIONS_DIR = path.join(__dirname, '../migrations');
const MIGRATIONS_TABLE = 'schema_migrations';

class MigrationRunner {
  constructor() {
    this.pool = new Pool(dbConfig);
  }

  async connect() {
    try {
      const client = await this.pool.connect();
      console.log('✅ Database connected successfully');
      client.release();
    } catch (error) {
      console.error('❌ Database connection failed:', error.message);
      process.exit(1);
    }
  }

  async ensureMigrationsTable() {
    const client = await this.pool.connect();
    try {
      await client.query(`
        CREATE TABLE IF NOT EXISTS ${MIGRATIONS_TABLE} (
          id SERIAL PRIMARY KEY,
          filename VARCHAR(255) NOT NULL UNIQUE,
          applied_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
          checksum VARCHAR(64) NOT NULL
        );
        CREATE INDEX IF NOT EXISTS idx_migrations_filename ON ${MIGRATIONS_TABLE}(filename);
      `);
      console.log(`📋 Migrations table '${MIGRATIONS_TABLE}' ready`);
    } finally {
      client.release();
    }
  }

  async getMigrationFiles() {
    try {
      const files = await fs.readdir(MIGRATIONS_DIR);
      return files
        .filter(file => file.endsWith('.sql') && !file.includes('seed'))
        .sort()
        .map(file => ({
          filename: file,
          filepath: path.join(MIGRATIONS_DIR, file),
        }));
    } catch (error) {
      if (error.code === 'ENOENT') {
        console.error(`❌ Migrations directory not found: ${MIGRATIONS_DIR}`);
      } else {
        console.error('❌ Error reading migrations directory:', error.message);
      }
      process.exit(1);
    }
  }

  async getAppliedMigrations() {
    const client = await this.pool.connect();
    try {
      const result = await client.query(
        `SELECT filename, applied_at FROM ${MIGRATIONS_TABLE} ORDER BY filename`
      );
      return result.rows;
    } finally {
      client.release();
    }
  }

  async calculateChecksum(filepath) {
    const crypto = require('crypto');
    const content = await fs.readFile(filepath, 'utf8');
    return crypto.createHash('sha256').update(content).digest('hex');
  }

  async applyMigration(migration) {
    const client = await this.pool.connect();
    try {
      // Start transaction
      await client.query('BEGIN');

      console.log(`⚡ Applying migration: ${migration.filename}`);
      
      const sql = await fs.readFile(migration.filepath, 'utf8');
      const checksum = await this.calculateChecksum(migration.filepath);
      
      // Apply the migration
      await client.query(sql);
      
      // Record the migration
      await client.query(
        `INSERT INTO ${MIGRATIONS_TABLE} (filename, checksum) VALUES ($1, $2)`,
        [migration.filename, checksum]
      );
      
      await client.query('COMMIT');
      console.log(`✅ Applied migration: ${migration.filename}`);
      
    } catch (error) {
      await client.query('ROLLBACK');
      console.error(`❌ Failed to apply migration ${migration.filename}:`, error.message);
      throw error;
    } finally {
      client.release();
    }
  }

  async rollbackMigration(migration) {
    // Note: This is a basic implementation. 
    // For production, you'd want separate rollback SQL files.
    console.log(`⚠️  Rollback not implemented for: ${migration.filename}`);
    console.log('   Consider creating rollback SQL files for production use.');
    
    const client = await this.pool.connect();
    try {
      await client.query('BEGIN');
      
      // Remove from migrations table
      await client.query(
        `DELETE FROM ${MIGRATIONS_TABLE} WHERE filename = $1`,
        [migration.filename]
      );
      
      await client.query('COMMIT');
      console.log(`📝 Removed migration record: ${migration.filename}`);
      
    } catch (error) {
      await client.query('ROLLBACK');
      console.error(`❌ Failed to rollback migration ${migration.filename}:`, error.message);
      throw error;
    } finally {
      client.release();
    }
  }

  async runSeed() {
    const seedFile = path.join(MIGRATIONS_DIR, 'seed.sql');
    try {
      const sql = await fs.readFile(seedFile, 'utf8');
      const client = await this.pool.connect();
      
      try {
        await client.query('BEGIN');
        console.log('🌱 Running seed data...');
        await client.query(sql);
        await client.query('COMMIT');
        console.log('✅ Seed data applied successfully!');
      } catch (error) {
        await client.query('ROLLBACK');
        console.error('❌ Failed to apply seed data:', error.message);
        throw error;
      } finally {
        client.release();
      }
    } catch (error) {
      if (error.code === 'ENOENT') {
        console.log('📋 No seed.sql file found, skipping seed data');
      } else {
        throw error;
      }
    }
  }

  async runMigrationsUp() {
    await this.ensureMigrationsTable();
    
    const migrationFiles = await this.getMigrationFiles();
    const appliedMigrations = await this.getAppliedMigrations();
    const appliedSet = new Set(appliedMigrations.map(m => m.filename));
    
    const pendingMigrations = migrationFiles.filter(
      m => !appliedSet.has(m.filename)
    );
    
    if (pendingMigrations.length === 0) {
      console.log('🎉 No pending migrations. Database is up to date!');
    } else {
      console.log(`📋 Found ${pendingMigrations.length} pending migration(s)`);
      
      for (const migration of pendingMigrations) {
        await this.applyMigration(migration);
      }
      
      console.log('🎉 All migrations applied successfully!');
    }
    
    // Ask if user wants to run seed data
    if (process.argv.includes('--seed')) {
      await this.runSeed();
    }
  }

  async runMigrationsDown() {
    const appliedMigrations = await this.getAppliedMigrations();
    
    if (appliedMigrations.length === 0) {
      console.log('📋 No migrations to rollback');
      return;
    }
    
    // Get the last applied migration
    const lastMigration = appliedMigrations[appliedMigrations.length - 1];
    
    console.log(`⏪ Rolling back migration: ${lastMigration.filename}`);
    await this.rollbackMigration(lastMigration);
    console.log('✅ Rollback completed');
  }

  async showStatus() {
    await this.ensureMigrationsTable();
    
    const migrationFiles = await this.getMigrationFiles();
    const appliedMigrations = await this.getAppliedMigrations();
    const appliedMap = new Map(
      appliedMigrations.map(m => [m.filename, m.applied_at])
    );
    
    console.log('\n📋 Migration Status:');
    console.log('==================');
    
    if (migrationFiles.length === 0) {
      console.log('No migration files found');
      return;
    }
    
    migrationFiles.forEach(migration => {
      const appliedAt = appliedMap.get(migration.filename);
      const status = appliedAt ? '✅ Applied' : '⏳ Pending';
      const timestamp = appliedAt ? `(${appliedAt.toISOString()})` : '';
      console.log(`${status} ${migration.filename} ${timestamp}`);
    });
    
    const appliedCount = appliedMigrations.length;
    const totalCount = migrationFiles.length;
    console.log(`\n📊 Summary: ${appliedCount}/${totalCount} migrations applied`);
  }

  async resetDatabase() {
    if (process.env.NODE_ENV === 'production') {
      console.error('❌ Database reset is not allowed in production!');
      process.exit(1);
    }
    
    console.log('⚠️  WARNING: This will drop all tables and data!');
    console.log('   Press Ctrl+C to cancel, or wait 5 seconds to continue...');
    
    await new Promise(resolve => setTimeout(resolve, 5000));
    
    const client = await this.pool.connect();
    try {
      await client.query('BEGIN');
      
      // Drop all tables in reverse dependency order
      console.log('🗑️  Dropping all tables...');
      
      const tables = [
        'workplace_notifications',
        'reminders', 
        'questionnaire_answers',
        'questionnaires',
        'appointments',
        'health_indicators',
        'health_checkup_results',
        'facility_availability',
        'medical_facilities',
        'users',
        MIGRATIONS_TABLE
      ];
      
      for (const table of tables) {
        await client.query(`DROP TABLE IF EXISTS ${table} CASCADE`);
        console.log(`   Dropped table: ${table}`);
      }
      
      // Drop functions
      await client.query('DROP FUNCTION IF EXISTS update_updated_at_column() CASCADE');
      console.log('   Dropped functions');
      
      await client.query('COMMIT');
      console.log('🎉 Database reset completed');
      
    } catch (error) {
      await client.query('ROLLBACK');
      console.error('❌ Database reset failed:', error.message);
      throw error;
    } finally {
      client.release();
    }
  }

  async close() {
    await this.pool.end();
  }
}

// Main execution
async function main() {
  const command = process.argv[2] || 'up';
  const runner = new MigrationRunner();
  
  try {
    await runner.connect();
    
    switch (command.toLowerCase()) {
      case 'up':
        await runner.runMigrationsUp();
        break;
        
      case 'down':
        await runner.runMigrationsDown();
        break;
        
      case 'status':
        await runner.showStatus();
        break;
        
      case 'seed':
        await runner.runSeed();
        break;
        
      case 'reset':
        await runner.resetDatabase();
        break;
        
      default:
        console.log('Usage: node migrate.js [up|down|status|seed|reset]');
        console.log('');
        console.log('Commands:');
        console.log('  up      Apply all pending migrations (default)');
        console.log('  down    Rollback the last migration');
        console.log('  status  Show migration status');
        console.log('  seed    Apply seed data only');
        console.log('  reset   Drop all tables (development only)');
        console.log('');
        console.log('Options:');
        console.log('  --seed  Run seed data after migrations (with up command)');
        process.exit(1);
    }
    
  } catch (error) {
    console.error('❌ Migration failed:', error.message);
    process.exit(1);
  } finally {
    await runner.close();
  }
}

// Handle uncaught errors
process.on('unhandledRejection', (error) => {
  console.error('❌ Unhandled promise rejection:', error);
  process.exit(1);
});

process.on('uncaughtException', (error) => {
  console.error('❌ Uncaught exception:', error);
  process.exit(1);
});

if (require.main === module) {
  main();
}

module.exports = MigrationRunner;