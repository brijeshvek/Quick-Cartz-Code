import React, { useState, useEffect } from "react";
import Items from "./Categories/Items";
import { Link } from "react-router-dom";
import { auth } from "../firebaseConfig";
import { onAuthStateChanged, signOut } from "firebase/auth";

function Navigactionbar({ cartItems = [] }) {
  const items = [
    "Apps & Games",
    "Beauty & Personal Care",
    "Books",
    "Car & Motorbikes",
    "Deals",
    "Electronic",
    "Fashion",
    "Footwear",
    "Furniture",
    "Gift Cards",
    "Grocery",
    "Health",
    "Home & Kitchen",
    "Jewellery",
    "Kids",
    "Sports",
    "Under 500",
    "Watches",
  ];

  const [location, setLocation] = useState("📍 Location");
  const [user, setUser] = useState(null);
  const [hoverUser, setHoverUser] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (u) => {
      setUser(u);
    });
    return () => unsubscribe();
  }, []);

  const handleDetectLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const { latitude, longitude } = position.coords;
          try {
            const response = await fetch(
              `https://nominatim.openstreetmap.org/reverse?lat=${latitude}&lon=${longitude}&format=json`
            );
            const data = await response.json();
            const city =
              data.address.city ||
              data.address.town ||
              data.address.village ||
              "";
            const state = data.address.state || "";
            const country = data.address.country || "";
            setLocation(`📍 ${city}, ${state}, ${country}`);
          } catch {
            setLocation("📍 Unable to detect location");
          }
        },
        () => setLocation("📍 Permission not allowed")
      );
    } else {
      setLocation("📍 Geolocation not supported");
    }
  };

  const handleLogout = async () => {
    await signOut(auth);
    setUser(null);
  };

  return (
    <>
      <header className="w-full bg-gray-100">
        <nav className="max-w-screen-xl mx-auto w-full flex items-center justify-between py-2  px-4 gap-3">
          <div className="flex-shrink-0">
            <Link to="/home">
              <img src="/Logo.png" alt="Logo" width={60} />
            </Link>
          </div>

          <div
            className="hidden md:block text-sm cursor-pointer"
            onClick={handleDetectLocation}
          >
            {location}
          </div>

          <div className="flex flex-grow items-center max-w-md border-2 border-black rounded-lg overflow-hidden">
            <select className="hidden md:block bg-black text-white py-2 w-24 h-10 border-r-2 border-black px-2">
              <option value="all">All</option>
              {items.map((item, i) => (
                <option key={i}>{item}</option>
              ))}
            </select>
            <input
              type="text"
              placeholder="Search"
              className="flex-grow p-2 outline-none text-base"
            />
            <button className="bg-black p-2">
              <img
                src="https://img.icons8.com/?size=24&id=132&format=png&color=FFFFFF"
                alt="Search"
              />
            </button>
          </div>

          <div className="hidden md:block">
            <select className="rounded p-2 border border-gray-300 text-sm">
              <option value="eng">ENG</option>
            </select>
          </div>

          {/* Auth User Display */}
          <div
            className="relative text-sm cursor-pointer w-32 text-gray-800"
            onMouseEnter={() => setHoverUser(true)}
            onMouseLeave={() => setHoverUser(false)}
          >
            {user ? (
              <div>
                Hello, {user.displayName || user.email?.split("@")[0]}
                {hoverUser && (
                  <div className="absolute bg-white border rounded shadow-md top-8 right-0 w-52 p-3 z-10">
                    <p className="font-medium text-gray-700">
                      {user.displayName || user.email}
                    </p>
                    <Link
                      to="/liked"
                      className="block mt-2 text-blue-600 hover:underline nav-link"
                    >
                      Wishlist
                    </Link>
                    <hr />
                    <button
                      className="mt-2 bg-red-500 text-white px-3 py-1 rounded text-sm hover:bg-red-600"
                      onClick={handleLogout}
                    >
                      Logout
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <Link to="/login" className="nav-link">
                Hello, Sing in
              </Link>
            )}
            <Link to="/account" className="nav-link">
              Accout & lists
            </Link>
          </div>

          <div className="hidden md:block w-28 text-sm text-gray-800">
            <Link to="/orders" className="text-black nav-link">
              Orders & Returns
            </Link>
          </div>

          {/* Likes */}

          {/* Cart */}
          <div className="hidden md:block relative">
            <Link to="/cart">
              <img
                src="https://img.icons8.com/?size=50&id=wFlitpRAdn3I&format=png&color=000000"
                alt="Cart"
                className="w-10"
              />
              {cartItems.length > 0 && (
                <span className="absolute -top-1 -right-2 bg-red-600 text-white text-xs font-bold px-1.5 rounded-full">
                  {cartItems.length}
                </span>
              )}
            </Link>
          </div>
        </nav>
      </header>

      {/* Mobile Location */}
      <header
        className="bg-gray-200 block md:hidden px-4 py-2 text-sm cursor-pointer"
        onClick={handleDetectLocation}
      >
        {location}
      </header>

      {/* Items List */}
      <Items />
    </>
  );
}

export default Navigactionbar;
