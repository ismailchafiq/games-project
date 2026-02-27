import { useState } from 'react';
import { Link } from 'react-router-dom';
import Footer from '../../components/footer/Footer';
import NavBar from '../../components/navbar/NavBar';
import '../../css/forgetpassword.css';

const ForgetPassword = () => {
    const [email, setEmail] = useState('');
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState(null);
    const [error, setError] = useState(null);

    const validateEmail = (value) => {
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage(null);
        setError(null);

        if (!validateEmail(email)) {
            setError('Please enter a valid email address.');
            return;
        }

        setLoading(true);
        try {
            const res = await fetch('/api/auth/forgot-password', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email }),
            });

            const data = await res.json();
            if (!res.ok) {
                throw new Error(data.message || 'Failed to send reset email');
            }

            setMessage(data.message || 'If that email is registered, a reset link has been sent.');
            setEmail('');
        } catch (err) {
            setError(err.message || 'Something went wrong');
        } finally {
            setLoading(false);
        }
    };

    return (
        <main>
            <NavBar />
            <section className="auth-section">
                <div className="auth-card">
                    <h2 className="section-title">Forgot Password</h2>

                    {message && <div className="auth-success">{message}</div>}
                    {error && <div className="auth-error">{error}</div>}

                    <form className="contact-form" onSubmit={handleSubmit}>
                        <input
                            type="email"
                            placeholder="Enter your email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                        />

                        <button type="submit" className="btn-primary" disabled={loading}>
                            {loading ? 'Sending...' : 'Send reset link'}
                        </button>
                    </form>

                    <div className="auth-helper">
                        <Link to="/login">Back to login</Link>
                    </div>
                </div>
            </section>
            <Footer />
        </main>
    );
};

export default ForgetPassword;
