import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { gamesApi } from "../../api/gamesApi";
import Footer from "../../components/footer/Footer";
import NavBar from "../../components/navbar/NavBar";
import "../../css/styles.css";
import cartService from "../../services/cartService";

const Home = () => {
  const [featuredGames, setFeaturedGames] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cartMessage, setCartMessage] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    fetchFeaturedGames();
  }, []);

  const fetchFeaturedGames = async () => {
    try {
      const response = await gamesApi.getGames(1, 3);

      if (response.success) {
        // Transform API data to match product format
        const transformedGames = response.data.map(game => ({
          id: game.id,
          name: game.name,
          description: game.short_screenshots?.[0]?.text || 'Discover this amazing game',
          price: Math.floor(Math.random() * 60) + 10,
          image: game.background_image || 'https://via.placeholder.com/600x400?text=No+Image',
          rating: game.rating,
        }));

        setFeaturedGames(transformedGames);
      }
    } catch (error) {
      console.error('Error fetching featured games:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddToCart = async (game) => {
    try {
      const token = localStorage.getItem('authToken');
      if (!token) {
        setCartMessage('Please login to add items to cart');
        setTimeout(() => navigate('/login'), 1500);
        return;
      }

      const response = await cartService.addToCart(
        game.id,
        game.name,
        game.image,
        game.price,
        1
      );

      if (response.success) {
        setCartMessage('✓ Added to cart! Go to cart to view.');
        setTimeout(() => setCartMessage(''), 3000);
      } else {
        setCartMessage('Error: ' + (response.message || 'Failed to add to cart'));
        setTimeout(() => setCartMessage(''), 3000);
      }
    } catch (error) {
      console.error('Cart error:', error);
      setCartMessage('Error: ' + (error.message || 'Failed to add to cart'));
      setTimeout(() => setCartMessage(''), 3000);
    }
  };

  return (
    <main>
      <NavBar />
      {/* Hero Section */}
      <section className="hero">
        <div className="container hero-content">
          <h1 className="hero-title">Find the Best Games Here With Good Price</h1>
          <p className="hero-subtitle">
            Try The Best Games Here Right Now!
          </p>
          <Link to="/products" className="btn btn-primary">
            Shop Now
          </Link>
        </div>
      </section>

      {/* About Section */}
      <section className="about-section">
        <div className="container about-grid">
          <div className="about-image">
            <img
              src={featuredGames[0]?.image || "https://upload.wikimedia.org/wikipedia/en/4/44/Red_Dead_Redemption_II.jpg"}
              alt={featuredGames[0]?.name || "Gaming store"}
            />
          </div>
          <div className="about-content">
            <h2 className="section-title">About Game Town</h2>
            <p>
              GameTown is your one-stop shp for Games, Ps plus.
            </p>
            <ul className="about-features">
              <li>Latest Games</li>
              <li>Security</li>
              <li>Fast & secure delivery</li>
            </ul>
          </div>
        </div>
      </section>
      {/* Products Section */}
      <section className="products-section">
        <div className="container">
          <h2 className="section-title">Featured Games</h2>

          {loading ? (
            <p style={{ textAlign: 'center', padding: '40px' }}>Loading featured games...</p>
          ) : (
            <div className="products-grid">
              {featuredGames.map((game) => (
                <div key={game.id} className="product-card">
                  <img
                    src={game.image}
                    alt={game.name}
                    className="product-image"
                    onError={(e) => e.target.src = 'https://via.placeholder.com/600x400?text=No+Image'}
                  />

                  <div className="product-info">
                    <h3 className="product-name">{game.name}</h3>
                    <p className="product-description">
                      {game.description}
                    </p>
                    {game.rating && <p style={{ fontSize: '0.9em', color: '#666' }}>⭐ {game.rating}/5</p>}
                    <div className="product-footer">
                      <span className="product-price">{game.price} DH</span>
                      <button
                        className="add-to-cart-btn"
                        onClick={() => handleAddToCart(game)}
                      >
                        Add to cart
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {cartMessage && (
            <p style={{ textAlign: 'center', color: 'green', marginTop: '20px', fontSize: '1.1em' }}>
              {cartMessage}
            </p>
          )}

          <div className="products-actions">
            <Link to="/products" className="btn btn-primary">
              See All Games
            </Link>
          </div>
        </div>
      </section>
      {/* Contact Section */}
      <section className="contact-section">
        <div className="container">
          <h2 className="section-title">Contact Us</h2>
          <form className="contact-form">
            <input type="text" placeholder="Your name" />
            <input type="email" placeholder="Your email" />
            <textarea placeholder="Your message"></textarea>
            <button type="submit" className="btn btn-primary">
              Send Message
            </button>
          </form>
        </div>
      </section>
      <Footer />
    </main>
  );
};

export default Home;
