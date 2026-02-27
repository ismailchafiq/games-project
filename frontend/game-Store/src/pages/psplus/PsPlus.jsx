import Footer from '../../components/footer/Footer';
import NavBar from '../../components/navbar/NavBar';
import '../../css/psplus.css';

function PsPlus() {
    return (
        <main>
            <NavBar />

            <section className="psplus-hero">
                <div className="container">

                    <h1 className="psplus-title">PlayStation Plus</h1>
                    <p className="psplus-sub">Monthly games, online multiplayer, and exclusive discounts.</p>
                    <div className="psplus-cta">
                        <button className="btn btn-primary">Join PS Plus</button>
                        <button className="btn btn-secondary">View Plans</button>
                    </div>
                </div>
            </section>

            <section className="psplus-benefits">
                <div className="container">
                    <h2 className="psplus-benefits-title">PlayStation Plus Benefits</h2>
                    <div className="psplus-benefits-grid">
                        <div className="psplus-benefit-card">
                            <div className="benefit-icon">🎮</div>
                            <h3>Monthly Games</h3>
                            <p>Download and play new games every month</p>
                        </div>
                        <div className="psplus-benefit-card">
                            <div className="benefit-icon">👥</div>
                            <h3>Online Multiplayer</h3>
                            <p>Play online with friends and gamers worldwide</p>
                        </div>
                        <div className="psplus-benefit-card">
                            <div className="benefit-icon">💰</div>
                            <h3>Exclusive Discounts</h3>
                            <p>Get up to 75% off on PlayStation Store games</p>
                        </div>
                        <div className="psplus-benefit-card">
                            <div className="benefit-icon">☁️</div>
                            <h3>Cloud Saves</h3>
                            <p>Access your game saves from any console</p>
                        </div>
                    </div>
                </div>
            </section>

            {/* Subscription tiers */}
            <section className="psplus-tiers">
                <div className="container">
                    <h2 className="psplus-tiers-title">Choose Your Plan</h2>
                    <p className="psplus-tiers-subtitle">Find the perfect PlayStation Plus plan for you</p>
                    <div className="psplus-tier-grid">
                        <div className="psplus-tier-card">
                            <div className="tier-badge tier-basic">🚀 BASIC</div>
                            <h3>Essential</h3>
                            <p className="psplus-price">100 DH / month</p>
                            <ul className="tier-features">
                                <li>✓ Online multiplayer</li>
                                <li>✓ Monthly downloadable games</li>
                                <li>✓ Exclusive discounts</li>
                            </ul>
                            <button className="btn btn-primary">Subscribe Now</button>
                        </div>

                        <div className="psplus-tier-card psplus-tier-popular">
                            <div className="tier-badge tier-popular">MOST POPULAR</div>
                            <h3>Extra</h3>
                            <p className="psplus-price">250 DH / month</p>
                            <ul className="tier-features">
                                <li>✓ All Essential features</li>
                                <li>✓ Game catalogue access</li>
                                <li>✓ Classic titles</li>
                            </ul>
                            <button className="btn btn-primary">Subscribe Now</button>
                        </div>

                        <div className="psplus-tier-card">
                            <div className="tier-badge tier-premium">👑 PREMIUM</div>
                            <h3>Premium</h3>
                            <p className="psplus-price">300 DH / month</p>
                            <ul className="tier-features">
                                <li>✓ All Extra features</li>
                                <li>✓ Cloud streaming & demos</li>
                                <li>✓ Game trials</li>
                            </ul>
                            <button className="btn btn-primary">Subscribe Now</button>
                        </div>
                    </div>
                </div>
            </section>



            <Footer />
        </main>
    );
}

export default PsPlus;