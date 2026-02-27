const axios = require('axios');

async function testGamesApi() {
  try {
    console.log('Testing backend games endpoint...');
    const response = await axios.get('http://localhost:8000/api/games?page=1&page_size=3');
    console.log('✅ Success:', JSON.stringify(response.data, null, 2).slice(0, 500));
  } catch (error) {
    console.error('❌ Error:', error.message);
    if (error.response) {
      console.error('Status:', error.response.status);
      console.error('Data:', error.response.data);
    }
  }
}

testGamesApi();
