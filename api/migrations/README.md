# MICHIBIKI Database Migrations

This directory contains PostgreSQL database migrations for the MICHIBIKI Healthcare System.

## Prerequisites

- PostgreSQL 12+ with PostGIS extension
- Node.js 18+ with npm/yarn
- Environment variables configured (see below)

## Environment Variables

Create a `.env` file in the api directory:

```bash
# Database Configuration
DB_HOST=localhost
DB_PORT=5432
DB_NAME=michibiki_dev
DB_USER=postgres
DB_PASSWORD=your_password

# For production
NODE_ENV=production  # Disables database reset functionality
```

## Migration Files

### 001_initial_schema.sql
Creates all core tables for the healthcare system:
- `users` - Employee users who receive health checkup results
- `medical_facilities` - Healthcare providers
- `facility_availability` - Real-time availability slots
- `health_checkup_results` - Digital health examination results
- `health_indicators` - Individual health metrics
- `appointments` - Scheduled medical visits
- `questionnaires` - Pre-visit medical questionnaires
- `questionnaire_answers` - Individual questionnaire responses
- `reminders` - Scheduled appointment notifications
- `workplace_notifications` - Privacy-safe workplace absence notices

### seed.sql
Contains sample data for development and testing:
- 5 sample medical facilities in Tokyo
- Facility availability slots for next 30 days
- 3 test user accounts
- Sample health checkup results with indicators

## Usage

### Install Dependencies
```bash
npm install
```

### Run Migrations
```bash
# Apply all pending migrations
npm run migrate

# Or explicitly run up migrations
npm run migrate:up

# Check migration status
npm run migrate:status

# Apply migrations and seed data
npm run migrate:seed
```

### Rollback Migrations
```bash
# Rollback last migration
npm run migrate:down
```

### Seed Data Only
```bash
# Apply seed data without running migrations
npm run seed
```

### Reset Database (Development Only)
```bash
# WARNING: This drops all tables and data
npm run migrate:reset
```

## Database Schema Features

### Performance Optimizations
- Comprehensive indexing strategy for common query patterns
- PostGIS spatial indexing for facility location searches
- JSONB indexes for flexible data structures
- Composite indexes for multi-column queries

### Data Integrity
- Foreign key constraints with appropriate cascade rules
- Check constraints for data validation
- Unique constraints to prevent duplicates
- Trigger-based automatic timestamp updates

### Security Considerations
- No sensitive data in plain text
- Phone number format validation (E.164)
- Email format validation
- Timezone and language validation

### Scalability Features
- UUID primary keys for distributed systems
- JSONB for flexible schema evolution
- Proper normalization with efficient joins
- Time-based partitioning ready structure

## Migration Script Features

### Safety Mechanisms
- Transaction-based migrations (atomic)
- Checksum verification for file integrity
- Migration state tracking
- Production-safe reset restrictions

### Development Features
- Detailed logging with emoji indicators
- Migration status overview
- Automatic seed data application
- Error handling with rollback

### Monitoring
- Applied migration tracking
- Execution time logging
- Connection pool management
- Graceful error handling

## Data Model Compliance

This database schema follows the specifications from:
- `specs/001-pdf-1-120/data-model.md`
- Full FHIR mapping compatibility (future-ready)
- Privacy-by-design architecture
- Healthcare data retention policies

## Troubleshooting

### Common Issues

1. **PostGIS Extension Missing**
   ```bash
   # Install PostGIS on Ubuntu/Debian
   sudo apt-get install postgresql-postgis

   # Create extension in database
   CREATE EXTENSION postgis;
   ```

2. **Connection Refused**
   - Check PostgreSQL is running
   - Verify connection parameters in .env
   - Check firewall/network settings

3. **Permission Denied**
   - Ensure database user has CREATE permissions
   - Grant necessary privileges:
   ```sql
   GRANT ALL PRIVILEGES ON DATABASE michibiki_dev TO your_user;
   ```

4. **Migration Already Applied**
   - Check status: `npm run migrate:status`
   - Use `migrate:reset` for development databases

### Best Practices

1. **Always backup production data before migrations**
2. **Test migrations on staging environment first**
3. **Review migration SQL before applying to production**
4. **Use transactions for complex multi-statement migrations**
5. **Keep migrations idempotent when possible**

## Contributing

When adding new migrations:

1. Use sequential numbering: `002_feature_name.sql`
2. Include rollback instructions in comments
3. Add comprehensive constraints and indexes
4. Update this README with schema changes
5. Test with seed data to ensure compatibility

## Support

For database-related issues:
- Check logs: `npm run logs`
- Verify schema: `npm run migrate:status`  
- Review error messages in migration output
- Consult the data model specification