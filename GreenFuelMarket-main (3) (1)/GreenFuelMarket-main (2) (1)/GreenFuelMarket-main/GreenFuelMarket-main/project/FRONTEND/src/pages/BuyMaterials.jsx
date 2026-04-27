import { IndianRupee } from "lucide-react";
import React, { useState, useEffect, useMemo } from "react";
import axios from "axios";
import { Search, Filter, Package, Truck, DollarSign } from "lucide-react";
import toast from "react-hot-toast";
import { useLocation, useNavigate } from 'react-router-dom';
import Navbar from '../components/Homepage/Navbar';
import { useCart } from '../context/CartContext';

export default function BuyMaterials() {
  const { cartItems, addToCart, removeFromCart, updateQuantity } = useCart();
  const location = useLocation();
  const navigate = useNavigate();
  const params = new URLSearchParams(location.search);
  const initialCategory = params.get('category') || 'all';
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [materials, setMaterials] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedSection, setSelectedSection] = useState("raw");
  const [loading, setLoading] = useState(true);
  const userRole = localStorage.getItem('userRole');
  const token = localStorage.getItem('token');


  // Fetch materials from backend
  // useEffect(() => {
  //   const fetchMaterials = async () => {
  //     try {
  //       const response = await axios.get(`${import.meta.env.VITE_BACKEND_URL}/api/materials`);
  //       setMaterials(response.data); // Store fetched data
  //     } catch (error) {
  //       console.error("Error fetching materials:", error);
  //     }
  //   };
  //   fetchMaterials();
  // }, []);
  useEffect(() => {
    const fetchMaterials = async () => {
      setLoading(true); // Start loading
      try {
        const response = await axios.get(`${import.meta.env.VITE_BACKEND_URL}/api/materials`);
        setMaterials(response.data);
      } catch (error) {
        console.error("Error fetching materials:", error);
        toast.error("Failed to fetch materials.");
      } finally {
        setLoading(false); // Stop loading in both success and error
      }
    };
    fetchMaterials();
  }, []);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const categories = {
    raw: ["Plastics", "Paper", "Organic"],
    sustainable: ["Energy", "Agriculture"]
  };

  // Filter materials based on section & category
  const filteredMaterials = useMemo(() => {
    return materials.filter((material) => {
      const matchesSection = material.section === selectedSection;
      const matchesCategory = selectedCategory === "all" || material.category === selectedCategory;
      const matchesSearch = material.name.toLowerCase().includes(searchTerm.toLowerCase());
      return matchesSection && matchesCategory && matchesSearch;
    });
  }, [materials, searchTerm, selectedCategory, selectedSection]);

  const handleAddToCart = (material) => {
    if (userRole === 'seller') {
      toast.error("Sellers cannot add items to the cart.");
      return;
    }

    const existingItem = cartItems?.find(item => item.id === material._id);
    const currentCartQuantity = existingItem ? existingItem.quantity : 0;

    if (currentCartQuantity >= material.quantity) {
      toast.error(`Only ${material.quantity} ${material.unit} available in stock.`);
      return;
    }

    addToCart({
      id: material._id,
      name: material.name,
      price: material.price,
      image: material.image,
      category: material.category,
      quantity: (existingItem ? existingItem.quantity + 1 : 1),
      maxQuantity: material.quantity,
    });

    toast.success("Added to cart!");
    navigate('/cart');
  };

  const handleBuyNow = (material) => {
    if (userRole === 'seller') {
      toast.error("Sellers cannot add items to the cart.");
      return;
    }

    if (material.quantity <= 0) {
      toast.error(`Only ${material.quantity} ${material.unit} available in stock.`);
      return;
    }

    const item = {
      id: material._id,
      name: material.name,
      price: material.price,
      image: material.image,
      category: material.category,
      quantity: 1,
      maxQuantity: material.quantity,
    };
    
    navigate('/cart', { state: { directBuyItem: item } });
  };


  return (
    <>
    <Navbar />
    <div className="min-h-screen bg-gray-50 pb-12">
      {/* Search Section */}
      <div className="bg-green-600 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <h1 className="text-4xl font-bold mb-4">Available Materials</h1>
          <p className="text-xl text-green-100">Find and purchase sustainable raw materials</p>

          <div className="mt-8 max-w-2xl mx-auto relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search for materials..."
              className="w-full pl-10 pr-4 py-3 rounded-lg bg-white text-gray-800 focus:outline-none focus:ring-2 focus:ring-green-400"
            />
          </div>
        </div>
      </div>

      {/* Section Tabs */}
      <div className="max-w-7xl mx-auto px-4 mt-8">
        <div className="flex space-x-4 mb-6">
          {["raw", "sustainable"].map((section) => (
            <button
              key={section}
              onClick={() => setSelectedSection(section)}
              className={`px-6 py-3 rounded-lg font-medium transition-all duration-300 ${selectedSection === section ? "bg-green-600 text-white shadow-lg transform -translate-y-1" : "bg-white text-gray-600 hover:bg-green-50"
                }`}
            >
              {section === "raw" ? "Raw Materials" : "Sustainable Products"}
            </button>
          ))}
        </div>

        {/* Filters */}
        <div className="flex items-center space-x-4 mb-6 overflow-x-auto pb-4">
          <Filter className="h-5 w-5 text-gray-400" />
          <span className="text-gray-600">Filter by:</span>
          <button
            onClick={() => setSelectedCategory("all")}
            className={`px-4 py-2 rounded-full ${selectedCategory === "all" ? "bg-green-600 text-white" : "bg-white text-gray-600 hover:bg-green-50"}`}
          >
            All Categories
          </button>
          {categories[selectedSection].map((category) => (
            <button
              key={category}
              onClick={() => setSelectedCategory(category)}
              className={`px-4 py-2 rounded-full ${selectedCategory === category ? "bg-green-600 text-white" : "bg-white text-gray-600 hover:bg-green-50"}`}
            >
              {category}
            </button>
          ))}
        </div>

        {/* Materials Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredMaterials.map((material) => (
            <div key={material._id} className="bg-white rounded-lg shadow-sm overflow-hidden transform transition-all duration-300 hover:shadow-xl hover:-translate-y-1">
              <img
                src={material.image}
                alt={material.name}
                className="w-full h-48 object-cover"
              />
              <div className="p-6">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-lg font-semibold">{material.name}</h3>
                  <span className="bg-green-100 text-green-600 px-2 py-1 rounded-full text-sm">
                    {material.category}
                  </span>
                </div>
                <p className="text-gray-600 text-sm mb-4">{material.description}</p>
                <div className="space-y-2">
                  <div className="flex items-center text-gray-600">
                    <IndianRupee className="h-4 w-4 mr-2" />
                    {material.price}
                  </div>
                  <div className="flex items-center text-gray-600">
                    <Package className="h-4 w-4 mr-2" />
                    <span className={material.quantity <= 0 ? "text-red-500 font-semibold" : ""}>
                      {material.quantity <= 0 ? "Out of Stock" : `${material.quantity} ${material.unit} available`}
                    </span>
                  </div>
                  <div className="flex items-center text-gray-600">
                    <Truck className="h-4 w-4 mr-2" />
                    {material.location}
                  </div>
                </div>
                {userRole === 'buyer' && (
                  <div className="mt-4 flex space-x-2">
                    {cartItems?.find(item => item.id === material._id) ? (
                      <>
                        <div className="flex-1 flex items-center justify-between border border-green-600 rounded-lg overflow-hidden">
                          <button 
                            onClick={() => {
                              const item = cartItems.find(i => i.id === material._id);
                              if (item.quantity > 1) {
                                updateQuantity(material._id, item.quantity - 1);
                              } else {
                                removeFromCart(material._id);
                                toast.success("Removed from cart");
                              }
                            }}
                            className="px-3 py-2 bg-green-50 text-green-700 hover:bg-green-100 font-bold transition-colors"
                          >
                            -
                          </button>
                          <span className="font-semibold px-2 text-green-800 text-sm">
                            {cartItems.find(item => item.id === material._id).quantity}
                          </span>
                          <button 
                            onClick={() => {
                              const item = cartItems.find(i => i.id === material._id);
                              if (item.quantity < material.quantity) {
                                updateQuantity(material._id, item.quantity + 1);
                              } else {
                                toast.error(`Only ${material.quantity} ${material.unit} available in stock.`);
                              }
                            }}
                            className="px-3 py-2 bg-green-50 text-green-700 hover:bg-green-100 font-bold transition-colors"
                          >
                            +
                          </button>
                        </div>
                        <button
                          onClick={() => navigate('/cart')}
                          className="flex-1 py-2 text-sm rounded-lg flex items-center justify-center bg-green-600 text-white hover:bg-green-700 transition-colors shadow-sm"
                        >
                          Go to Cart
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          onClick={() => handleAddToCart(material)}
                          className={`flex-1 py-2 text-sm rounded-lg flex items-center justify-center font-medium ${
                            material.quantity <= 0
                              ? "bg-gray-100 text-gray-400 cursor-not-allowed border border-gray-200" 
                              : "bg-white text-green-700 hover:bg-green-50 transition-colors border-2 border-green-600"
                            }`}
                          disabled={material.quantity <= 0}
                        >
                          {material.quantity <= 0 ? "Out of Stock" : "Add to Cart"}
                        </button>
                        <button
                          onClick={() => handleBuyNow(material)}
                          className={`flex-1 py-2 text-sm rounded-lg flex items-center justify-center font-medium shadow-sm ${
                            material.quantity <= 0
                              ? "bg-gray-300 cursor-not-allowed" 
                              : "bg-green-600 text-white hover:bg-green-700 transition-colors"
                            }`}
                          disabled={material.quantity <= 0}
                        >
                          {material.quantity <= 0 ? "Out of Stock" : "Buy Now"}
                        </button>
                      </>
                    )}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>

        {filteredMaterials.length === 0 && (
          <p className="text-center text-gray-500 mt-6">No materials found.</p>
        )}
      </div>
    </div>
    </>
  );
}

