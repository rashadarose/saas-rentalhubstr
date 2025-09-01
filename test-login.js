// Test login functionality
const fetch = require('node-fetch');

async function testLogin() {
  try {
    console.log('Testing login with email/password...');
    
    const response = await fetch('http://localhost:5000/api/auth/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email: 'test@example.com',
        password: 'password123'
      }),
    });
    
    const data = await response.json();
    console.log('Login response:', JSON.stringify(data, null, 2));
    
    if (data.success) {
      console.log('✅ Login successful!');
      console.log('User data:', data.data.user);
      
      // Check if name is present in the token
      const token = data.data.tokens.accessToken;
      const tokenPayload = JSON.parse(Buffer.from(token.split('.')[1], 'base64').toString('utf-8'));
      console.log('Token payload:', tokenPayload);
      
      if (tokenPayload.name) {
        console.log('✅ Name is present in the token!');
      } else {
        console.log('❌ Name is NOT present in the token!');
      }
    } else {
      console.log('❌ Login failed:', data.error || data.message || 'Unknown error');
    }
  } catch (error) {
    console.error('Error during login test:', error);
  }
}

testLogin();
