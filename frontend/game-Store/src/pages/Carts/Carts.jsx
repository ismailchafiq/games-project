import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Footer from "../../components/footer/Footer";
import NavBar from "../../components/navbar/NavBar";
import "../../css/carts.css";
import cartService from "../../services/cartService";

const Carts = () => {
  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    fetchCart();

    // Refetch cart when user returns to this page
    const handleVisibilityChange = () => {
      if (!document.hidden) {
        fetchCart();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, []);

  const fetchCart = async () => {
    try {
      const token = localStorage.getItem('authToken');
      if (!token) {
        navigate('/login');
        return;
      }

      const response = await cartService.getCart();
      if (response.success) {
        setCartItems(response.data.items || []);
      } else {
        setError(response.message || 'Failed to load cart');
      }
    } catch (err) {
      setError('Error loading cart');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleQuantityChange = async (gameId, newQuantity) => {
    if (newQuantity < 1) return;

    try {
      const response = await cartService.updateQuantity(gameId, newQuantity);
      if (response.success) {
        setCartItems(response.data.items || []);
      }
    } catch (err) {
      setError('Failed to update quantity');
    }
  };

  const handleRemoveItem = async (gameId) => {
    try {
      const response = await cartService.removeFromCart(gameId);
      if (response.success) {
        setCartItems(response.data.items || []);
      }
    } catch (err) {
      setError('Failed to remove item');
    }
  };

  const handleClearCart = async () => {
    try {
      const response = await cartService.clearCart();
      if (response.success) {
        setCartItems([]);
      }
    } catch (err) {
      setError('Failed to clear cart');
    }
  };

  const handleCheckout = async () => {
    try {
      // Get user data from localStorage
      const userEmail = localStorage.getItem('userEmail');
      const userName = localStorage.getItem('userName');
      const authToken = localStorage.getItem('authToken');

      if (!userEmail || !userName || !authToken) {
        setError('User information not found. Please log in again.');
        navigate('/login');
        return;
      }

      // Prepare order data
      const orderData = {
        cartItems: cartItems,
        total: getCartTotal(),
        userEmail: userEmail,
        userName: userName
      };

      // Send email
      const emailResponse = await fetch('http://localhost:8000/api/send-checkout-email', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${authToken}`
        },
        body: JSON.stringify(orderData)
      });

      const result = await emailResponse.json();

      if (result.success) {
        alert('✅ Order confirmed! A confirmation email has been sent to both you and our admin.');
        // Clear the cart after successful checkout
        await handleClearCart();
        navigate('/products');
      } else {
        setError('Failed to send confirmation email: ' + result.message);
      }
    } catch (err) {
      console.error('Checkout error:', err);
      setError('Error processing checkout: ' + err.message);
    }
  };

  const getCartTotal = () => {
    return cartItems.reduce(
      (total, item) => total + item.price * item.quantity,
      0
    );
  };

  if (loading) {
    return (
      <div>
        <NavBar />
        <main className="cart-page">
          <div className="container">
            <p style={{ textAlign: 'center', padding: '40px' }}>Loading cart...</p>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div>
      <NavBar />

      <main className="cart-page">
        <div className="cart-header">
          <h1 className="cart-title">🛒 Shopping Cart</h1>
          <p className="cart-subtitle">Review and manage your items</p>
        </div>

        <div className="container">
          {error && <p style={{ color: '#ff6b6b', textAlign: 'center', marginBottom: '20px', padding: '12px', background: 'rgba(255,107,107,0.1)', borderRadius: '8px' }}>{error}</p>}

          {cartItems.length === 0 ? (
            <div className="empty-cart">
              <p className="empty-icon">🛒</p>
              <p className="empty-text">Your cart is empty</p>
              <Link to="/products" className="btn-primary" style={{ display: 'inline-block', marginTop: '1rem' }}>Continue Shopping</Link>
            </div>
          ) : (
            <div className="cart-content">
              <div className="cart-items">
                {cartItems.map(
                  ({ gameId, name, image, price, quantity }) => (
                    <div key={gameId} className="cart-item">
                      <img
                        src={image}
                        alt={name}
                        className="cart-item-image"
                        onError={(e) => e.target.src = 'https://via.placeholder.com/120x120?text=No+Image'}
                      />

                      <div className="cart-item-details">
                        <h3 className="cart-item-name">{name}</h3>
                        <p className="cart-item-info">Quantity: <span className="qty-badge">{quantity}</span></p>
                      </div>

                      <div className="cart-item-price">
                        <div className="price-info">
                          <p className="item-price">{price} DH</p>
                          <p className="item-total">{(price * quantity).toFixed(2)} DH</p>
                        </div>
                        <button
                          className="remove-btn"
                          onClick={() => handleRemoveItem(gameId)}
                          title="Remove from cart"
                        >
                          ✕
                        </button>
                      </div>
                    </div>
                  )
                )}
              </div>

              <div className="cart-summary">
                <div className="summary-content">
                  <h3 className="summary-title">Order Summary</h3>

                  <div className="summary-info">
                    <div className="summary-row">
                      <span>Items:</span>
                      <span className="summary-value">{cartItems.reduce((total, item) => total + item.quantity, 0)}</span>
                    </div>
                    <div className="summary-row">
                      <span>Subtotal:</span>
                      <span className="summary-value">{getCartTotal().toFixed(2)} DH</span>
                    </div>
                    <div className="summary-row shipping">
                      <span>Shipping:</span>
                      <span className="summary-value">Free</span>
                    </div>
                  </div>

                  <div className="summary-total">
                    <span>Total:</span>
                    <span className="total-price">{getCartTotal().toFixed(2)} DH</span>
                  </div>

                  <div className="cart-actions">
                    <button className="btn-primary checkout-btn" onClick={handleCheckout}>Proceed to Checkout</button>
                    <Link to="/products" className="btn-secondary">Continue Shopping</Link>
                    <button
                      className="btn-danger"
                      onClick={handleClearCart}
                    >
                      Clear Cart
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default Carts;
