import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

function Items() {
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();

  const items = [
    "Electronic",
    "Fashion",
    "Footwear",
    "Kids",
    "Home & Kitchen",
    "Grocery",
    "Beauty & Personal Care",
    "Sports",
    "Books",
    "Health",
  ];

  const handleCategoryClick = (category) => {
    setMenuOpen(false); // close sidebar
    navigate(`/category/${encodeURIComponent(category)}`);
  };

  return (
    <section className="bg-black text-white py-2 items-section">
      <div className="max-w-screen-xl mx-auto w-full px-4">
        <header className="">
          <nav className="flex justify-around align-middle items-section">
            {/* Sidebar menu */}
            <div className="hidden md:block">
              <button
                className="flex align-middle text-white"
                onClick={() => setMenuOpen(true)}
              >
                <img
                  src="https://img.icons8.com/?size=100&id=8113&format=png&color=FFFFFF"
                  alt="menu"
                  className="w-6 h-6 mr-2"
                />
                <span>All</span>
              </button>

              {menuOpen && (
                <div className="fixed top-0 left-0 w-64 h-full bg-black shadow-lg z-50 p-5 overflow-y-auto">
                  <div className="flex justify-between items-center mb-4">
                    <h2 className="text-xl font-bold">Categories</h2>
                    <button
                      className="text-white text-xl mx-3"
                      onClick={() => setMenuOpen(false)}
                    >
                      ✕
                    </button>
                  </div>
                  <ul className="">
                    {items.map((item, index) => (
                      <li key={index}>
                        <button
                          onClick={() => handleCategoryClick(item)}
                          className="text-white"
                        >
                          {item}
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            {/* Horizontal scrollable categories */}
            <div className="overflow-x-auto w-full md:w-auto scrollbar-hide">
              <ul className="flex space-x-4">
                {items.map((item, index) => (
                  <li key={index}>
                    <button
                      onClick={() => handleCategoryClick(item)}
                      className="text-white whitespace-nowrap mx-2"
                    >
                      {item}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </nav>
        </header>
      </div>
    </section>
  );
}

export default Items;
