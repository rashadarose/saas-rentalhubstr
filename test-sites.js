// Test database connection and site creation
import Database from '../backend/src/database';

async function testSiteCreation() {
  try {
    console.log('Testing database connection...');
    await Database.connect();
    console.log('✅ Database connected successfully!');

    // Test site creation query
    const siteId = `test-site-${Date.now()}`;
    const userId = 'test-user';
    const name = 'Test Site';
    const subdomain = 'test-site';
    
    console.log('Testing site creation...');
    await Database.query(
      'INSERT INTO sites (id, user_id, name, subdomain, custom_domain, description, is_active, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, NOW(), NOW())',
      [siteId, userId, name, subdomain, null, 'Test description', true]
    );
    console.log('✅ Site created successfully!');

    // Test site retrieval
    const [sites] = await Database.query(
      'SELECT * FROM sites WHERE user_id = ?',
      [userId]
    );
    console.log('✅ Sites retrieved:', sites);

    // Clean up test site
    await Database.query(
      'DELETE FROM sites WHERE id = ?',
      [siteId]
    );
    console.log('✅ Test site cleaned up!');

  } catch (error) {
    console.error('❌ Test failed:', error);
  } finally {
    await Database.close();
  }
}

if (require.main === module) {
  testSiteCreation();
}
