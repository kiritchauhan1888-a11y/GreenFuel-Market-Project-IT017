import React, { useState, useEffect } from 'react';
import { Upload, Package, MapPin, DollarSign, FileText, Tag as TagIcon } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import axios from "axios";
import { IndianRupee } from "lucide-react";
import { Phone, Mail } from "lucide-react";


export default function SellMaterial({ onListMaterial }) {
  const navigate = useNavigate();
  const [imagePreview, setImagePreview] = useState(null);
  const [section, setSection] = useState('raw');
  const [formData, setFormData] = useState({
    category: "",
    materialName: "",
    price: "",
    quantity: "",
    unit: "",
    location: "",
    phone: "",
    email: "",
    description: "",
  });

  const materialOptions = {
    raw: {
      "Plastics": ["PET Bottles", "HDPE Containers", "PP Pellets", "Mixed Plastic Waste"],
      "Paper": ["Cardboard", "Mixed Paper", "Newspaper", "Office Paper"],
      "Organic": ["Food Waste", "Agricultural Waste", "Wood Chips", "Green Waste"]
    },
    sustainable: {
      "Energy": ["Solar Panels", "Wind Turbine Parts", "Battery Components", "Biogas", "Biofuel"],
      "Agriculture": ["Organic Fertilizers", "Sustainable Seeds", "Eco-friendly Tools"]
    }
  };

  const [materialOptions2, setMaterialOptions2] = useState([]);

  useEffect(() => {
    window.scrollTo(0, 0);
    
    // Fetch user profile to pre-fill email
    const fetchUserProfile = async () => {
      try {
        const token = localStorage.getItem('token');
        if (!token) return;
        
        const base = import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000';
        const res = await fetch(`${base}/api/auth/profile`, {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        });

        if (res.ok) {
          const userData = await res.json();
          setFormData(prev => ({
            ...prev,
            email: userData.email || ""
          }));
        }
      } catch (err) {
        console.error('Error fetching profile:', err);
      }
    };

    fetchUserProfile();
  }, []);

  const handleImageChange = async (e) => {
    const file = e.target.files?.[0];

    if (file) {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("upload_preset", "imageupload"); // Your Cloudinary upload preset

      try {
        const response = await axios.post(
          "https://api.cloudinary.com/v1_1/drpyjhhsu/image/upload", // Your Cloudinary cloud name
          formData
        );

        if (response.data.secure_url) {
          setImagePreview(response.data.secure_url); // Store the Cloudinary image URL
        }
      } catch (error) {
        console.error("Error uploading image:", error);
      }
    }
  };


  const handleCategoryChange = (e) => {
    const category = e.target.value;
    setFormData({ ...formData, category, materialName: "" });
    setMaterialOptions2(category ? materialOptions[section][category] : []);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.category.trim() ||
      !formData.materialName.trim() ||
      !formData.price.trim() ||
      !formData.quantity.trim() ||
      !formData.unit.trim() ||
      !formData.location.trim() ||
      !formData.phone.trim() ||
      !formData.email.trim() ||
      !formData.description.trim()) {
      toast.error('Please fill in all fields');
      return;
    }
    // Validate email and phone number
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const phoneRegex = /^[0-9]{10}$/; // Adjust as per format requirement

    if (!emailRegex.test(formData.email)) {
      toast.error('Invalid email format');
      return;
    }

    if (!phoneRegex.test(formData.phone)) {
      toast.error('Invalid phone number');
      return;
    }
    // Validate price and quantity
    const price = parseFloat(formData.price);
    const quantity = parseInt(formData.quantity);

    if (isNaN(price) || price <= 0) {
      toast.error('Invalid price value');
      return;
    }

    if (isNaN(quantity) || quantity <= 0) {
      toast.error('Invalid quantity value');
      return;
    }

    const newMaterial = {
      name: formData.materialName,
      category: formData.category,
      price: parseFloat(formData.price),
      quantity: parseInt(formData.quantity),
      unit: formData.unit,
      location: formData.location,
      phone: formData.phone,
      email: formData.email,
      description: formData.description,
      section: section,
      image: imagePreview || "https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?auto=format&fit=crop&q=80",
      seller: {
        name: "Your Company",
        rating: 5.0,
        yearsActive: 1,
        address: "Your Address",
        certifications: ["ISO 9001"]
      }
    };

    try {
      const response = await axios.post(`${import.meta.env.VITE_BACKEND_URL}/api/materials`, newMaterial);

      if (response.status === 201) {
        toast.success("Material listed successfully!");
        navigate("/dashboard");
      }
    } catch (error) {
      console.error("Error listing material:", error);
      toast.error("Failed to list material. Try again!");
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-xl shadow-sm p-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-8">List Your Material</h1>

          {/* Section Selection */}
          <div className="flex space-x-4 mb-8">
            {/* <button
              onClick={() => setSection('raw')}
              className={`px-6 py-3 rounded-lg font-medium transition-all duration-300 ${section === 'raw'
                ? 'bg-green-600 text-white shadow-lg transform -translate-y-1'
                : 'bg-white text-gray-600 hover:bg-green-50 border border-gray-200'
                }`}
            >
              Raw Materials
            </button>
            <button
              onClick={() => setSection('sustainable')}
              className={`px-6 py-3 rounded-lg font-medium transition-all duration-300 ${section === 'sustainable'
                ? 'bg-green-600 text-white shadow-lg transform -translate-y-1'
                : 'bg-white text-gray-600 hover:bg-green-50 border border-gray-200'
                }`}
            >
              Sustainable Products
            </button> */}

            <div className="relative flex items-center bg-gray-200 rounded-full p-1 w-[250px]">

              <div
                className={`absolute top-1 left-1 h-10 w-[120px] rounded-full bg-green-600 transition-transform duration-300
      ${section === 'sustainable' ? 'translate-x-[124px]' : 'translate-x-0'}`}
              ></div>


              <button
                onClick={() => setSection('raw')}
                className={`z-10 w-[120px] h-10 text-sm font-semibold rounded-full transition-all duration-300
      ${section === 'raw' ? 'text-white' : 'text-gray-800'}`}
              >
                Raw Materials
              </button>

              {/* Sustainable Products Button (multi-line) */}
              <button
                onClick={() => setSection('sustainable')}
                className={`z-10 w-[120px] h-10 text-sm font-semibold rounded-full transition-all duration-300 text-center
      ${section === 'sustainable' ? 'text-white' : 'text-gray-800'}`}
              >
                Sustainable<br />Products
              </button>
            </div>

          </div>






          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Image Upload */}
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700">Material Images</label>
              <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 border-dashed rounded-lg">
                <div className="space-y-1 text-center">
                  {imagePreview ? (
                    <div className="relative">
                      <img
                        src={imagePreview}
                        alt="Preview"
                        className="mx-auto h-64 w-full object-cover rounded-lg"
                      />
                      <button
                        type="button"
                        onClick={() => setImagePreview(null)}
                        className="absolute top-2 right-2 bg-red-500 text-white p-1 rounded-full hover:bg-red-600"
                      >
                        ×
                      </button>
                    </div>
                  ) : (
                    <>
                      <Upload className="mx-auto h-12 w-12 text-gray-400" />
                      <div className="flex text-sm text-gray-600">
                        <label className="relative cursor-pointer bg-white rounded-md font-medium text-green-600 hover:text-green-500">
                          <span>Upload a file</span>
                          <input
                            type="file"
                            className="sr-only"
                            accept="image/*"
                            onChange={handleImageChange}
                          />
                        </label>
                        <p className="pl-1">or drag and drop</p>
                      </div>
                      <p className="text-xs text-gray-500">PNG, JPG, GIF up to 10MB</p>
                    </>
                  )}
                </div>
              </div>
            </div>

            {/* Material Details */}
            <div className="grid grid-cols-1 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700">Category</label>
                <div className="mt-1 relative rounded-md shadow-sm">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center">
                    <TagIcon className="h-5 w-5 text-gray-400" />
                  </div>
                  <select
                    required
                    className="block w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg focus:ring-green-500 focus:border-green-500"
                    value={formData.category}
                    onChange={handleCategoryChange}
                  >
                    <option value="">Select a category</option>
                    {Object.keys(materialOptions[section]).map((category) => (
                      <option key={category} value={category}>
                        {category}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">Material Name</label>
                <div className="mt-1 relative rounded-md shadow-sm">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center">
                    <Package className="h-5 w-5 text-gray-400" />
                  </div>
                  <select
                    required
                    className="block w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg focus:ring-green-500 focus:border-green-500"
                    disabled={!formData.category}
                    value={formData.materialName}
                    onChange={(e) => setFormData({ ...formData, materialName: e.target.value })}
                  >
                    <option value="">Select material type</option>
                    {materialOptions2.map((material) => (
                      <option key={material} value={material}>
                        {material}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700">Price per Unit</label>
                  <div className="mt-1 relative rounded-md shadow-sm">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center">
                      <IndianRupee className="h-5 w-5 text-gray-400" />
                    </div>
                    <input
                      type="number"
                      required
                      min="1"
                      step="1"
                      className="block w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg focus:ring-green-500 focus:border-green-500"
                      placeholder="0.00"
                      value={formData.price}
                      onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">Quantity</label>
                  <div className="mt-1 relative rounded-md shadow-sm">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center">
                      <Package className="h-5 w-5 text-gray-400" />
                    </div>
                    <input
                      type="number"
                      required
                      min="1"
                      className="block w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg focus:ring-green-500 focus:border-green-500"
                      placeholder="Quantity"
                      value={formData.quantity}
                      onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">Unit</label>
                  <div className="mt-1 relative rounded-md shadow-sm">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center">
                      <Package className="h-5 w-5 text-gray-400" />
                    </div>
                    <select
                      required
                      className="block w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg focus:ring-green-500 focus:border-green-500"
                      value={formData.unit}
                      onChange={(e) => setFormData({ ...formData, unit: e.target.value })}
                    >
                      <option value="">Select unit</option>
                      <option value="tons">Tons</option>
                      <option value="kg">Kilograms</option>
                      <option value="pieces">Pieces</option>
                      <option value="sets">Sets</option>
                      <option value="gallons">Gallons</option>
                      <option value="liters">Liters</option>
                    </select>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">Location</label>
                <div className="mt-1 relative rounded-md shadow-sm">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center">
                    <MapPin className="h-5 w-5 text-gray-400" />
                  </div>
                  <input
                    type="text"
                    required
                    className="block w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg focus:ring-green-500 focus:border-green-500"
                    placeholder="City, Country"
                    value={formData.location}
                    onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                  />
                </div>
              </div>

              {/* seller contact details */}
              <div>
                <label className="block text-sm font-medium text-gray-700">Phone Number</label>
                <div className="mt-1 relative rounded-md shadow-sm">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center">
                    <Phone className="h-5 w-5 text-gray-400" />
                  </div>
                  <input
                    type="tel"
                    required
                    className="block w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg focus:ring-green-500 focus:border-green-500"
                    placeholder="+91 9876543210"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">Email ID</label>
                <div className="mt-1 relative rounded-md shadow-sm">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center">
                    <Mail className="h-5 w-5 text-gray-400" />
                  </div>
                  <input
                    type="email"
                    required
                    readOnly
                    className="block w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg focus:ring-green-500 focus:border-green-500 bg-gray-50 text-gray-500 cursor-not-allowed"
                    placeholder="you@example.com"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  />
                </div>
                <p className="text-xs text-gray-500 mt-1">This is your registered seller email. It cannot be changed.</p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">Description</label>
                <div className="mt-1 relative rounded-md shadow-sm">
                  <div className="absolute top-3 left-3">
                    <FileText className="h-5 w-5 text-gray-400" />
                  </div>
                  <textarea
                    required
                    rows={4}
                    className="block w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg focus:ring-green-500 focus:border-green-500"
                    placeholder="Describe your material, including quality, specifications, and any certifications..."
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  />
                </div>
              </div>
            </div>

            <div className="flex justify-end space-x-4">
              <button
                type="button"
                onClick={() => navigate('/marketplace')}
                className="px-6 py-3 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700"
              >
                List Material
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
