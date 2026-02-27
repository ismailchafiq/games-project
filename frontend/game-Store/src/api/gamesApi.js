const API_BASE_URL = 'http://localhost:8000/api';

export const gamesApi = {
  // Get all games
  getGames: async (page = 1, pageSize = 20) => {
    try {
      const response = await fetch(`${API_BASE_URL}/games?page=${page}&page_size=${pageSize}`);
      if (!response.ok) throw new Error('Failed to fetch games');
      return await response.json();
    } catch (error) {
      console.error('Error fetching games:', error);
      return { success: false, data: [], error: error.message };
    }
  },

  // Get game by ID
  getGameById: async (id) => {
    try {
      const response = await fetch(`${API_BASE_URL}/games/${id}`);
      if (!response.ok) throw new Error('Failed to fetch game');
      return await response.json();
    } catch (error) {
      console.error('Error fetching game:', error);
      return { success: false, data: null, error: error.message };
    }
  },

  // Search games
  searchGames: async (query) => {
    try {
      const response = await fetch(`${API_BASE_URL}/search?query=${encodeURIComponent(query)}&page_size=20`);
      if (!response.ok) throw new Error('Failed to search games');
      return await response.json();
    } catch (error) {
      console.error('Error searching games:', error);
      return { success: false, data: [], error: error.message };
    }
  },

  // Get top rated games
  getTopRatedGames: async (page = 1, pageSize = 20) => {
    try {
      const response = await fetch(`${API_BASE_URL}/games/top-rated?page=${page}&page_size=${pageSize}`);
      if (!response.ok) throw new Error('Failed to fetch top rated games');
      return await response.json();
    } catch (error) {
      console.error('Error fetching top rated games:', error);
      return { success: false, data: [], error: error.message };
    }
  },

  // Get games by genre
  getGamesByGenre: async (genre, page = 1, pageSize = 20) => {
    try {
      const response = await fetch(`${API_BASE_URL}/genres/${genre}/games?page=${page}&page_size=${pageSize}`);
      if (!response.ok) throw new Error('Failed to fetch games by genre');
      return await response.json();
    } catch (error) {
      console.error('Error fetching games by genre:', error);
      return { success: false, data: [], error: error.message };
    }
  },

  // Get all genres
  getGenres: async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/genres`);
      if (!response.ok) throw new Error('Failed to fetch genres');
      return await response.json();
    } catch (error) {
      console.error('Error fetching genres:', error);
      return { success: false, data: [], error: error.message };
    }
  },
};
