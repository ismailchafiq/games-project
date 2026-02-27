import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { gamesApi } from '../../api/gamesApi';
import Footer from '../../components/footer/Footer';
import NavBar from '../../components/navbar/NavBar';
import '../../css/prodect.css';
import cartService from '../../services/cartService';

const AllProdects = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [cartMessage, setCartMessage] = useState('');
  const pageSize = 20;
  const navigate = useNavigate();

  // Debounce search input
  useEffect(() => {
    const t = setTimeout(() => setDebouncedQuery(searchQuery.trim()), 500);
    return () => clearTimeout(t);
  }, [searchQuery]);

  // Fetch when page or debounced search changes
  useEffect(() => {
    // Reset to page 1 when search changes
    setCurrentPage(1);
  }, [debouncedQuery]);

  useEffect(() => {
    fetchGames(currentPage);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentPage, debouncedQuery]);

  const fetchGames = async (page) => {
    setLoading(true);
    setError(null);
    try {
      let response;

      if (debouncedQuery) {
        // Use backend search endpoint with pagination
        const res = await fetch(`/api/search?query=${encodeURIComponent(debouncedQuery)}&page=${page}&page_size=${pageSize}`);
        response = await res.json();
      } else {
        response = await gamesApi.getGames(page, pageSize);
      }

      if (response && response.success) {
        const transformedGames = response.data.map(game => ({
          id: game.id,
          name: game.name,
          description: game.description || game.short_screenshots?.[0]?.text || 'No description available',
          price: Math.floor(Math.random() * 60) + 10,
          image: game.background_image || 'https://via.placeholder.com/300x400?text=No+Image',
          rating: game.rating,
        }));

        setProducts(transformedGames);
        setTotalCount(response.count || transformedGames.length);
      } else {
        setProducts([]);
        setTotalCount(0);
        setError('Failed to fetch games');
      }
    } catch (err) {
      setError(err.message);
      console.error('Error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleAddToCart = async (product) => {
    try {
      const token = localStorage.getItem('authToken');
      if (!token) {
        setCartMessage('Please login to add items to cart');
        setTimeout(() => navigate('/login'), 1500);
        return;
      }

      const response = await cartService.addToCart(
        product.id,
        product.name,
        product.image,
        product.price,
        1
      );

      if (response.success) {
        setCartMessage('✓ Added to cart! Go to cart to view.');
        setTimeout(() => setCartMessage(''), 3000);
      } else {
        setCartMessage('Error: ' + (response.message || 'Failed to add to cart'));
        setTimeout(() => setCartMessage(''), 3000);
      }
    } catch (err) {
      console.error('Cart error:', err);
      setCartMessage('Error: ' + (err.message || 'Failed to add to cart'));
      setTimeout(() => setCartMessage(''), 3000);
    }
  };

  const totalPages = Math.ceil(totalCount / pageSize) || 1;

  return (
    <div>
      <NavBar />
      <main className="products-page">
        {/* Hero Banner */}
        <section className="products-hero">
          <div className="hero-overlay"></div>
          <img
            src="https://media.gq-magazine.co.uk/photos/645b5c3c8223a5c3801b8b26/16:9/w_2560%2Cc_limit/100-best-games-hp-b.jpg"
            alt="Gaming Hero"
            className="hero-image"
          />
          <div className="hero-content">
            <h1 className="hero-title">Explore All Games</h1>
            <p className="hero-subtitle">Discover thousands of amazing games</p>
          </div>
        </section>

        <div className="container">
          {/* Search bar */}
          <div className="search-container">
            <input
              type="search"
              placeholder="Search games..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="search-input"
            />
            <button
              onClick={() => setSearchQuery('')}
              className="clear-btn"
            >
              Clear
            </button>
          </div>

          {loading ? (
            <p style={{ textAlign: 'center', padding: '40px' }}>Loading games...</p>
          ) : (
            <>
              {error && <p style={{ color: 'red', textAlign: 'center' }}>Error: {error}</p>}
              <div className="products-grid">
                {products.map((product) => (
                  <div key={product.id} className="product-card">
                    <img
                      src={product.image}
                      alt={product.name}
                      className="product-image"
                      onError={(e) => e.target.src = 'https://via.placeholder.com/300x400?text=No+Image'}
                    />
                    <div className="product-info">
                      <h3 className="product-name">{product.name}</h3>
                      <p className="product-description">{product.description}</p>
                      {product.rating && <p className="product-rating">⭐ {product.rating}/5</p>}
                      <div className="product-footer">
                        <span className="product-price">{product.price} DH</span>
                        <button className="add-to-cart-btn" onClick={() => handleAddToCart(product)}>Add to cart</button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {cartMessage && (
                <p style={{ textAlign: 'center', color: 'green', marginTop: '20px', fontSize: '1.1em' }}>
                  {cartMessage}
                </p>
              )}

              <div className="pagination">
                <button
                  className="page-nav"
                  onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                  disabled={currentPage === 1}
                >
                  Previous
                </button>
                <span className="page-number active">{currentPage}</span>
                <span style={{ margin: '0 10px' }}>of {totalPages}</span>
                <button
                  className="page-nav"
                  onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                  disabled={currentPage === totalPages}
                >
                  Next
                </button>
              </div>
            </>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default AllProdects;
