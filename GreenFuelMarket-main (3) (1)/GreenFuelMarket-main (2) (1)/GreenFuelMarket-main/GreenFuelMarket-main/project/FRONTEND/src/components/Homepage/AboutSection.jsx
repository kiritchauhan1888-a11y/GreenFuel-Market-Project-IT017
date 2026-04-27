import React from 'react';
import { Leaf, Users, Globe, Shield } from 'lucide-react';

const AboutSection = () => {
  const stats = [
    { label: 'Active Users', value: '10K+', icon: <Users className="h-6 w-6 text-green-600" /> },
    { label: 'Green Energy Traded', value: '50MW+', icon: <Leaf className="h-6 w-6 text-green-600" /> },
    { label: 'Global Partners', value: '100+', icon: <Globe className="h-6 w-6 text-green-600" /> },
    { label: 'Secure Transactions', value: '100%', icon: <Shield className="h-6 w-6 text-green-600" /> },
  ];

  return (
    <section id="about" className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-3xl font-extrabold text-gray-900 sm:text-4xl">
            About GreenFuel Market
          </h2>
          <p className="mt-4 text-xl text-gray-600 max-w-3xl mx-auto">
            We are dedicated to accelerating the global transition to sustainable energy by creating 
            a transparent, efficient, and accessible marketplace for green fuels and raw materials.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
          <div className="space-y-6">
            <h3 className="text-2xl font-bold text-gray-900">Our Mission</h3>
            <p className="text-gray-600 text-lg leading-relaxed">
              GreenFuel Market was founded with a clear vision: to make sustainable energy 
              sourcing as simple and reliable as traditional fossil fuels. By connecting 
              verified producers directly with businesses and consumers, we're building 
              the infrastructure for a greener tomorrow.
            </p>
            <div className="grid grid-cols-2 gap-6 pt-6">
              {stats.map((stat, index) => (
                <div key={index} className="bg-green-50 p-4 rounded-lg flex items-center space-x-4">
                  <div className="bg-white p-2 rounded-full shadow-sm">
                    {stat.icon}
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-green-700">{stat.value}</div>
                    <div className="text-sm text-gray-600 font-medium">{stat.label}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="relative">
            <div className="aspect-w-16 aspect-h-9 rounded-2xl overflow-hidden shadow-2xl">
              <img 
                src="https://images.unsplash.com/photo-1473341304170-971dccb5ac1e?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80" 
                alt="Wind turbines in a green field" 
                className="object-cover w-full h-[500px]"
              />
            </div>
            <div className="absolute -bottom-6 -right-6 bg-green-600 text-white p-8 rounded-xl shadow-xl hidden lg:block">
              <p className="text-2xl font-bold mb-1">Empowering</p>
              <p className="text-lg text-green-100">Sustainable Future</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default AboutSection;
