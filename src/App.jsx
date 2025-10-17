import React, { useState, useEffect } from "react";
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import HomePage from "./Components/HomePages/HomePage";
import Navigactionbar from "./Components/Navigactionbar";
import Phonemanubar from "./Components/Phonemanubar";
import Footer from "./Components/Footer";
import Itemsproducts from "./Components/Categories/itemproducts";
import AddCarts from "./Components/Categories/AddCarts";
import PaymentMathod from "./Components/Payment/PaymentMathod";
import ProductDetails from "./Components/Categories/ProductDetails";
import ReturnOrder from "./Components/Order/RetuernOrder";
import LikedItems from "./Components/Categories/LikedItems";
import OrderItem from "./Components/Order/OrderItem";
import OrderTracking from "./Components/Order/OrderTracking";
import OrderSuccess from "./Components/Order/OrderSuccess";
import SliderManager from "./Components/Admin/SliderManager";
import LoginPage from "./Components/Auth/LoginPage";
import RegisterPage from "./Components/Auth/RegisterPage";
import UserOrders from "./Components/Order/UserOrders";
// import AddDataButton from "./Components/Admin/AddDataButton";

function App() {
  const location = useLocation();
  const hideNavAndFooter =
    location.pathname === "/login" || location.pathname === "/signup";
  const [cartItems, setCartItems] = useState([]);
  const [likedItems, setLikedItems] = useState([]);
  const [allProducts, setAllProducts] = useState([]);
  const [language, setLanguage] = useState("en");

  // Load all products once
  useEffect(() => {
    fetch("/Productlist.json")
      .then((res) => res.json())
      .then((data) => {
        const flat = data.categories.flatMap((cat) =>
          cat.products.map((product) => ({
            ...product,
            category: cat.category,
          }))
        );
        setAllProducts(flat);
      });
  }, []);

  const addToCart = (product) => {
    setCartItems((prevCart) => {
      const existingItem = prevCart.find((item) => item.id === product.id);
      if (existingItem) {
        return prevCart.map((item) =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      } else {
        return [...prevCart, { ...product, quantity: 1 }];
      }
    });
  };

  const updateQuantity = (id, delta) => {
    setCartItems((prevItems) =>
      prevItems
        .map((item) =>
          item.id === id ? { ...item, quantity: item.quantity + delta } : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  return (
    <>
      {!hideNavAndFooter && (
        <Navigactionbar
          cartItems={cartItems}
          likedItems={likedItems}
          language={language}
          setLanguage={setLanguage}
        />
      )}
      <div className="max-w-screen-xl mx-auto w-full px-4">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/home" element={<HomePage />} />
          <Route
            path="/cart"
            element={
              <AddCarts cartItems={cartItems} updateQuantity={updateQuantity} />
            }
          />
          <Route
            path="/checkout"
            element={
              <OrderItem
                cartItems={cartItems}
                totalAmount={cartItems.reduce(
                  (total, item) => total + item.price * item.quantity,
                  0
                )}
              />
            }
          />
          <Route
            path="/category/:categoryName"
            element={
              <Itemsproducts
                addToCart={addToCart}
                likedItems={likedItems}
                setLikedItems={setLikedItems}
              />
            }
          />
          <Route
            path="/product/:id"
            element={<ProductDetails addToCart={addToCart} />}
          />
          <Route path="/orders" element={<UserOrders />} />
          <Route path="/return-orders" element={<ReturnOrder />} />
          <Route path="/track-order" element={<OrderTracking />} />
          <Route path="/order-success" element={<OrderSuccess />} />
          <Route
            path="/liked"
            element={
              <LikedItems likedItems={likedItems} allProducts={allProducts} />
            }
          />

          <Route path="/payment" element={<PaymentMathod />} />
          <Route path="/slider-manager" element={<SliderManager />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/signup" element={<RegisterPage />} />
          {/* <Route path="/setup-data" element={<DataSetup />} /> */}
        </Routes>
      </div>
      {!hideNavAndFooter && <Phonemanubar />}
      {/* <AddDataButton/> */}
      {!hideNavAndFooter && <Footer />}
      {/* <Add/> */}
    </>
  );
}

export default App;
