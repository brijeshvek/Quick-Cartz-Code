import React, { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

function ProductDetails({ addToCart }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { product } = location.state || {};
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [selectedSize, setSelectedSize] = useState(product?.size?.[0] || "");

  const productImages =
    Array.isArray(product?.images) && product.images.length > 0
      ? product.images
      : product?.img_url
      ? [product.img_url]
      : ["/fallback.jpg"];

  if (!product) {
    return (
      <div className="p-6">
        <p>No product data found.</p>
        <button
          className="mt-4 bg-black text-white px-4 py-2 rounded"
          onClick={() => navigate(-1)}
        >
          Go Back
        </button>
      </div>
    );
  }

  const handleAddToCart = () => {
    if (addToCart) {
      addToCart({ ...product, size: [selectedSize] });
    }
  };

  const handleBuyNow = () => {
    if (addToCart) {
      addToCart({ ...product, size: [selectedSize] });
    }
    navigate("/checkout", {
      state: {
        cartItems: [{ ...product, size: [selectedSize] }],
        totalAmount: product.price,
      },
    });
  };

  const handleSizeChange = (e) => {
    setSelectedSize(e.target.value);
  };

  return (
    <div className="p-4">
      <div className="bg-white p-6 shadow rounded">
        {/* Image Slider */}
        <div className="relative">
          <img
            src={productImages[currentImageIndex]}
            alt={product.title}
            onError={(e) => (e.target.src = "/fallback.jpg")}
            className="w-full h-96 object-contain rounded"
          />
        </div>

        {/* Dots */}
        {productImages.length > 1 && (
          <div className="flex justify-center mt-4 space-x-2">
            {productImages.map((_, index) => (
              <button
                key={index}
                onClick={() => setCurrentImageIndex(index)}
                className={`w-3 h-3 rounded-2 mx-2 border-2 transition-all duration-300 ${
                  index === currentImageIndex
                    ? "bg-black border-black"
                    : "bg-gray-300 border-gray-400 hover:bg-gray-400"
                }`}
              />
            ))}
          </div>
        )}

        {/* Product Details */}
        <div>
          <h2 className="text-2xl font-bold mb-2">
            {product.brand || product.title}
          </h2>
          <p className="text-gray-600 mb-2">{product.description}</p>
          <p className="text-yellow-500 text-lg mb-2">★★★★★</p>
          <div className="flex items-center gap-2">
            <span className="text-xl font-bold text-gray-800">
              ₹{product.price}
            </span>
            <span className="text-green-600">
              ({product.discount || 10}% Off)
            </span>
          </div>
          <p className="mt-2 text-sm">
            <mark className="bg-yellow-200">
              Save ₹{product.coupon || 5000}
            </mark>{" "}
            with coupon
          </p>
          <p className="text-xs mt-1 text-gray-700">
            Free Delivery <b>Sun, 20 Mar</b>
          </p>
          <p className="text-xs text-gray-700 mb-4">
            or Fast Delivery <b>Tomorrow, 15 Mar</b>
          </p>
          <div style={{ marginBottom: 16 }}>
            <label style={{ fontWeight: "bold" }}>Product Size</label>
            <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
              {["S", "M", "L", "XL", "XXL"].map((sz) => (
                <label
                  key={sz}
                  style={{
                    display: "inline-block",
                    border:
                      selectedSize === sz
                        ? "2px solid #007bff"
                        : "1px solid #ccc",
                    background: selectedSize === sz ? "#007bff" : "#f9f9f9",
                    color: selectedSize === sz ? "#fff" : "#333",
                    borderRadius: 6,
                    padding: "8px 18px",
                    cursor: "pointer",
                    fontWeight: "bold",
                    transition: "all 0.2s",
                  }}
                >
                  <input
                    type="radio"
                    name="size"
                    value={sz}
                    checked={selectedSize === sz}
                    onChange={handleSizeChange}
                    style={{ display: "none" }}
                  />
                  {sz}
                </label>
              ))}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col md:flex-row">
            <button
              className="flex-1 bg-black text-white px-4 py-2 my-2 mx-2 rounded hover:bg-gray-800"
              onClick={handleAddToCart}
            >
              Add to Cart
            </button>
            <button
              className="flex-1 bg-orange-600 text-white px-4 py-2 my-2 mx-2 rounded hover:bg-orange-700"
              onClick={handleBuyNow}
            >
              Buy Now
            </button>
          </div>

          {product.size && <div>Size: {product.size}</div>}
        </div>
      </div>
    </div>
  );
}

export default ProductDetails;
