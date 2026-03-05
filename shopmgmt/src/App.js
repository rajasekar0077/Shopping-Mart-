import './App.css';
import { useState } from 'react';

// Generate 100 dress items
const generateDresses = () => {
  const dressTypes = ['Casual', 'Formal', 'Evening', 'Cocktail', 'Maxi', 'Midi', 'Pencil', 'A-line', 'Wrap', 'Shift'];
  const colors = ['Red', 'Blue', 'Black', 'White', 'Green', 'Pink', 'Purple', 'Yellow', 'Orange', 'Gold'];
  const dresses = [];
  
  for (let i = 1; i <= 100; i++) {
    const type = dressTypes[(i - 1) % dressTypes.length];
    const color = colors[(i - 1) % colors.length];
    dresses.push({
      id: i,
      name: `${color} ${type} Dress ${i}`,
      price: (19.99 + (i % 50)),
      stock: Math.floor(Math.random() * 100) + 5,
      image: `https://via.placeholder.com/200?text=${type}+${i}`,
      category: type,
      color: color
    });
  }
  return dresses;
};

function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [currentUser, setCurrentUser] = useState('');
  const [users, setUsers] = useState([]);
  const [showSignUp, setShowSignUp] = useState(false);
  const [products] = useState(generateDresses());
  const [activeTab, setActiveTab] = useState('shop');
  const [cart, setCart] = useState([]);
  const [showCart, setShowCart] = useState(false);

  // Handle Sign Up
  const handleSignUp = (email, password) => {
    if (users.find(u => u.email === email)) {
      alert('Email already registered!');
      return;
    }
    setUsers([...users, { email, password }]);
    alert('Account created! Please sign in.');
    setShowSignUp(false);
  };

  // Handle Sign In
  const handleSignIn = (email, password) => {
    const user = users.find(u => u.email === email && u.password === password);
    if (user) {
      setIsLoggedIn(true);
      setCurrentUser(email);
      setShowSignUp(false);
    } else {
      alert('Invalid email or password!');
    }
  };

  // Handle Sign Out
  const handleSignOut = () => {
    setIsLoggedIn(false);
    setCurrentUser('');
    setCart([]);
    setShowCart(false);
  };

  // Add to cart
  const addToCart = (product) => {
    const existing = cart.find(item => item.id === product.id);
    if (existing) {
      setCart(cart.map(item =>
        item.id === product.id
          ? { ...item, quantity: item.quantity + 1 }
          : item
      ));
    } else {
      setCart([...cart, { ...product, quantity: 1 }]);
    }
  };

  // Remove from cart
  const removeFromCart = (productId) => {
    setCart(cart.filter(item => item.id !== productId));
  };

  // If not logged in, show auth page
  if (!isLoggedIn) {
    return <AuthPage onSignUp={handleSignUp} onSignIn={handleSignIn} onToggleForm={() => setShowSignUp(!showSignUp)} showSignUp={showSignUp} />;
  }

  return (
    <div className="App">
      <nav className="navbar">
        <h1>👗 Dress Shop</h1>
        <div className="nav-center">
          <button 
            className={activeTab === 'shop' ? 'active' : ''} 
            onClick={() => setActiveTab('shop')}
          >
            Shop
          </button>
          <button 
            className={activeTab === 'dashboard' ? 'active' : ''} 
            onClick={() => setActiveTab('dashboard')}
          >
            Dashboard
          </button>
        </div>
        <div className="nav-right">
          <button className="cart-btn" onClick={() => setShowCart(!showCart)}>
            🛒 Cart ({cart.length})
          </button>
          <span className="user-info">{currentUser}</span>
          <button className="logout-btn" onClick={handleSignOut}>Sign Out</button>
        </div>
      </nav>

      {showCart && (
        <div className="cart-sidebar">
          <h3>Shopping Cart</h3>
          {cart.length === 0 ? (
            <p>Your cart is empty</p>
          ) : (
            <>
              {cart.map(item => (
                <div key={item.id} className="cart-item">
                  <div>
                    <p><strong>{item.name}</strong></p>
                    <p>${item.price} x {item.quantity}</p>
                  </div>
                  <button onClick={() => removeFromCart(item.id)} className="btn-remove">×</button>
                </div>
              ))}
              <div className="cart-total">
                <strong>Total: ${cart.reduce((sum, item) => sum + (item.price * item.quantity), 0).toFixed(2)}</strong>
              </div>
              <button className="checkout-btn">Checkout</button>
            </>
          )}
        </div>
      )}

      <main className="main-content">
        {activeTab === 'shop' && (
          <section className="shop">
            <h2>👗 Dress Collection - {products.length} Items</h2>
            <div className="products-grid">
              {products.map(product => (
                <div key={product.id} className="product-card">
                  <div className="product-image">
                    <img src={product.image} alt={product.name} />
                  </div>
                  <h3>{product.name}</h3>
                  <p className="category">{product.category}</p>
                  <p className="price">${product.price}</p>
                  <p className="stock">Stock: {product.stock}</p>
                  <button className="btn-add-cart" onClick={() => addToCart(product)}>Add to Cart</button>
                </div>
              ))}
            </div>
          </section>
        )}

        {activeTab === 'dashboard' && (
          <section className="dashboard">
            <h2>Dashboard</h2>
            <div className="stats-grid">
              <div className="stat-card">
                <h3>Total Dresses</h3>
                <p className="stat-number">{products.length}</p>
              </div>
              <div className="stat-card">
                <h3>Total Stock</h3>
                <p className="stat-number">{products.reduce((sum, p) => sum + p.stock, 0)}</p>
              </div>
              <div className="stat-card">
                <h3>Total Value</h3>
                <p className="stat-number">${(products.reduce((sum, p) => sum + (p.price * p.stock), 0)).toFixed(2)}</p>
              </div>
              <div className="stat-card">
                <h3>Cart Items</h3>
                <p className="stat-number">{cart.length}</p>
              </div>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}

// Auth Page Component
function AuthPage({ onSignUp, onSignIn, onToggleForm, showSignUp }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (showSignUp) {
      if (password !== confirmPassword) {
        alert('Passwords do not match!');
        return;
      }
      onSignUp(email, password);
    } else {
      onSignIn(email, password);
    }
    setEmail('');
    setPassword('');
    setConfirmPassword('');
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <h1>👗 Dress Shop</h1>
        <h2>{showSignUp ? 'Create Account' : 'Sign In'}</h2>
        <form onSubmit={handleSubmit}>
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          {showSignUp && (
            <input
              type="password"
              placeholder="Confirm Password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
            />
          )}
          <button type="submit" className="auth-btn">
            {showSignUp ? 'Sign Up' : 'Sign In'}
          </button>
        </form>
        <p>
          {showSignUp ? 'Already have an account?' : "Don't have an account?"}
          <button type="button" className="toggle-form" onClick={onToggleForm}>
            {showSignUp ? ' Sign In' : ' Sign Up'}
          </button>
        </p>
      </div>
    </div>
  );
}

export default App;
