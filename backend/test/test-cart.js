const axios = require('axios');

async function testCart() {
  try {
    // First, login to get token
    console.log('1. Testing login...');
    const loginRes = await axios.post('http://localhost:8000/api/auth/login', {
      email: 'test@example.com',
      password: 'password123'
    });
    
    const token = loginRes.data.token;
    console.log('✅ Login successful, token:', token.slice(0, 20) + '...');

    // Now test adding to cart
    console.log('\n2. Testing add to cart...');
    const cartRes = await axios.post('http://localhost:8000/api/cart/add', {
      gameId: 3498,
      name: 'Grand Theft Auto V',
      image: 'https://media.rawg.io/media/games/20a/20aa03a10cda45239fe22d035c0ebe64.jpg',
      price: 49,
      quantity: 1
    }, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });

    console.log('✅ Add to cart successful:', JSON.stringify(cartRes.data, null, 2).slice(0, 300));

    // Get cart
    console.log('\n3. Testing get cart...');
    const getRes = await axios.get('http://localhost:8000/api/cart', {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });

    console.log('✅ Get cart successful:', JSON.stringify(getRes.data, null, 2).slice(0, 300));

  } catch (error) {
    console.error('❌ Error:', error.response?.data || error.message);
  }
}

testCart();
