import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { ShoppingCart, User, Leaf } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { useCart } from '../../context/CartContext';

const Navbar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { cartItems } = useCart();

  const handleHashLink = (e, hash) => {
    if (location.pathname === '/') {
      e.preventDefault();
      const element = document.getElementById(hash.replace('#', ''));
      if (element) {
        element.scrollIntoView({ behavior: 'smooth' });
        window.history.pushState(null, '', `/${hash}`);
      }
    }
  };
  const token = localStorage.getItem('token');
  const userRole = localStorage.getItem('userRole');

  const handleUserClick = () => {
    if (token) {
      navigate('/dashboard');
    } else {
      navigate('/login');
    }
  };

  const handleCartClick = () => {
    navigate('/cart');
  };

  const totalItems = cartItems?.reduce((sum, item) => sum + item.quantity, 0) || 0;

  return (
    <nav className="bg-white shadow-md sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-2">
            <Leaf className="h-8 w-8 text-green-600" />
            <span className="text-xl font-bold text-gray-900">GreenFuel Market</span>
          </Link>

          {/* Navigation Links */}
          {location.pathname !== '/marketplace/buy' && (
            <div className="hidden md:flex items-center space-x-8">
              <Link 
                to="/" 
                className="text-gray-700 hover:text-green-600 transition-colors font-medium"
              >
                Home
              </Link>
              <Link
                to="/marketplace"
                className="text-gray-700 hover:text-green-600 transition-colors font-medium"
              >
                Marketplace
              </Link>
              <Link
                to="/#about"
                onClick={(e) => handleHashLink(e, '#about')}
                className="text-gray-700 hover:text-green-600 transition-colors font-medium"
              >
                About
              </Link>
              <Link
                to="/#contact"
                onClick={(e) => handleHashLink(e, '#contact')}
                className="text-gray-700 hover:text-green-600 transition-colors font-medium"
              >
                Contact
              </Link>
            </div>
          )}

          {/* Right Side Icons */}
          <div className="flex items-center space-x-4">
            {userRole === 'buyer' && location.pathname !== '/' && (
              <button
                onClick={handleCartClick}
                className="p-2 text-gray-700 hover:text-green-600 transition-colors relative"
                aria-label="Shopping Cart"
              >
                <ShoppingCart className="h-6 w-6" />
                {totalItems > 0 && (
                  <span className="absolute top-0 right-0 inline-flex items-center justify-center px-2 py-1 text-xs font-bold leading-none text-white transform translate-x-1/4 -translate-y-1/4 bg-red-500 rounded-full">
                    {totalItems > 99 ? '99+' : totalItems}
                  </span>
                )}
              </button>
            )}
            <button
              onClick={handleUserClick}
              className="p-2 text-gray-700 hover:text-green-600 transition-colors"
              aria-label="User Account"
            >
              <User className="h-6 w-6" />
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;

