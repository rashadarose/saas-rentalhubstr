// Test authentication endpoints
const testAuth = async () => {
  const baseUrl = 'http://localhost:9000/api';
  
  console.log('Testing authentication endpoints...\n');
  
  // Test registration
  try {
    console.log('1. Testing user registration...');
    const registerResponse = await fetch(`${baseUrl}/auth/register`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        name: 'Test User',
        email: 'test@example.com',
        password: 'password123'
      })
    });
    
    const registerData = await registerResponse.json();
    console.log('Registration response:', JSON.stringify(registerData, null, 2));
    
    if (registerData.success) {
      console.log('✅ Registration successful!');
      
      // Test login with the same credentials
      console.log('\n2. Testing user login...');
      const loginResponse = await fetch(`${baseUrl}/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: 'test@example.com',
          password: 'password123'
        })
      });
      
      const loginData = await loginResponse.json();
      console.log('Login response:', JSON.stringify(loginData, null, 2));
      
      if (loginData.success) {
        console.log('✅ Login successful!');
        console.log('🎉 Authentication system is working perfectly!');
      } else {
        console.log('❌ Login failed:', loginData.error);
      }
    } else {
      console.log('❌ Registration failed:', registerData.error);
    }
    
  } catch (error) {
    console.error('Error testing authentication:', error.message);
  }
};

testAuth();
