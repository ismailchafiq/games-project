const axios = require('axios');

async function testSignup() {
  try {
    const response = await axios.post('http://localhost:8000/api/auth/signup', {
      fullname: 'Test User',
      email: 'test@example.com',
      password: 'password123',
      confirmPassword: 'password123'
    });
    console.log('✅ Signup successful:', JSON.stringify(response.data, null, 2));
  } catch (error) {
    console.error('❌ Signup failed:', error.response?.data || error.message);
  }
}

testSignup();
