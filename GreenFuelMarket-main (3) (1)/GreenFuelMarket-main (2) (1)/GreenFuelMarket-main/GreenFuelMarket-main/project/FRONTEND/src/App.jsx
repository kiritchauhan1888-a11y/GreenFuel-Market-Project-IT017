import { Routes, Route } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import Homepage from "./pages/Homepage";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import Dashboard from "./pages/Dashboard";
import Marketplace from "./pages/Marketplace";
import BuyMaterials from "./pages/BuyMaterials";
import SellMaterial from "./pages/SellMaterial";
import Cart from "./pages/Cart";
import AuthWrapper from "./components/AuthWrapper";
import { CartProvider } from "./context/CartContext";

function App() {
  return (
    <CartProvider>
      <Toaster position="top-right" />
      <Routes>
        <Route path="/" element={<Homepage />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route 
          path="/dashboard" 
          element={
            <AuthWrapper>
              <Dashboard />
            </AuthWrapper>
          } 
        />
        <Route path="/marketplace" element={<Marketplace />} />
        <Route 
          path="/marketplace/buy" 
          element={<BuyMaterials />} 
        />
        <Route path="/marketplace/sell" element={<SellMaterial />} />
        <Route 
          path="/cart" 
          element={<Cart />} 
        />
      </Routes>
    </CartProvider>
  );
}

export default App;
