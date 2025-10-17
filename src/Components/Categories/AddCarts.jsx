import React from "react";
import { useNavigate } from "react-router-dom";

function AddCarts({ cartItems, updateQuantity }) {
  // Calculate total price
  const totalPrice = cartItems.reduce(
    (total, item) => total + item.price * item.quantity,
    0
  );
  const navigate = useNavigate();

  const handleCheckout = () => {
    navigate("/checkout", {
      state: {
        cartItems,
        totalAmount: totalPrice.toFixed(2),
      },
    });
  };

  const handleRemoveItem = (itemId) => {
    updateQuantity(itemId, -999); // Remove item by setting quantity to 0
  };

  const handleContinueShopping = () => {
    navigate("/");
  };

  if (cartItems.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-gray-100 p-4">
        <div className="text-center bg-white rounded-lg shadow-md p-8 max-w-md">
          <div className="text-6xl mb-4">🛒</div>
          <h2 className="text-2xl font-bold text-gray-800 mb-2">
            Your Cart is Empty
          </h2>
          <p className="text-gray-600 mb-6">
            Looks like you haven't added any items to your cart yet.
          </p>
          <button
            onClick={handleContinueShopping}
            className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors"
          >
            Continue Shopping
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col lg:flex-row p-4 bg-gray-100 min-h-screen gap-6">
      {/* Cart Items Section */}
      <div className="lg:basis-8/12">
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-2xl font-bold text-gray-800 mb-6">
            Shopping Cart ({cartItems.length} items)
          </h2>

          {cartItems.map((item, index) => (
            <div
              key={index}
              className="border-b border-gray-200 pb-6 mb-6 last:border-b-0 last:mb-0"
            >
              <div className="flex items-center gap-4">
                <img
                  src={
                    item.img_url ||
                    item.images?.[0] ||
                    "https://via.placeholder.com/150x150?text=Product"
                  }
                  alt={item.title}
                  className="w-24 h-24 object-cover rounded-lg"
                  onError={(e) => {
                    e.target.src =
                      "https://via.placeholder.com/150x150?text=Product";
                  }}
                />
                <div className="flex-1">
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="text-lg font-semibold text-gray-800">
                        {item.brand || item.title}
                      </h3>
                      <p className="text-sm text-gray-600 mt-1 line-clamp-2">
                        {item.description}
                      </p>
                      {item.size && (
                        <p className="text-sm text-gray-500 mt-1">
                          Size: {item.size.join(", ")}
                        </p>
                      )}
                    </div>
                    <button
                      onClick={() => handleRemoveItem(item.id)}
                      className="text-red-500 hover:text-red-700 p-1"
                      title="Remove item"
                    >
                      ✕
                    </button>
                  </div>

                  <div className="flex items-center justify-between mt-4">
                    <div className="flex items-center gap-3">
                      <button
                        className="bg-gray-200 hover:bg-gray-300 px-3 py-1 rounded-lg transition-colors"
                        onClick={() => updateQuantity(item.id, -1)}
                        disabled={item.quantity <= 1}
                      >
                        −
                      </button>
                      <span className="text-lg font-medium w-8 text-center">
                        {item.quantity}
                      </span>
                      <button
                        className="bg-gray-200 hover:bg-gray-300 px-3 py-1 rounded-lg transition-colors"
                        onClick={() => updateQuantity(item.id, 1)}
                      >
                        +
                      </button>
                    </div>
                    <div className="text-right">
                      <p className="text-lg font-bold text-gray-800">
                        ₹{(item.price * item.quantity).toFixed(2)}
                      </p>
                      {item.coupon && (
                        <p className="text-sm text-green-600">
                          Save ₹{(item.price - item.coupon) * item.quantity}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Order Summary Section */}
      <div className="lg:basis-4/12">
        <div className="bg-white rounded-lg shadow-md p-6 sticky top-4">
          <h3 className="text-xl font-bold text-gray-800 mb-4">
            Order Summary
          </h3>

          <div className="space-y-3 mb-6">
            <div className="flex justify-between text-gray-600">
              <span>Subtotal ({cartItems.length} items)</span>
              <span>₹{totalPrice.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-gray-600">
              <span>Shipping</span>
              <span className="text-green-600">Free</span>
            </div>
            <div className="flex justify-between text-gray-600">
              <span>Tax</span>
              <span>₹{(totalPrice * 0.18).toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-gray-600">
              <span>Discount</span>
              <span className="text-green-600">-₹0.00</span>
            </div>
            <hr className="border-gray-200" />
            <div className="flex justify-between text-xl font-bold text-gray-800">
              <span>Total</span>
              <span>₹{(totalPrice * 1.18).toFixed(2)}</span>
            </div>
          </div>

          <div className="mb-4">
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <span>🎫</span>
              <span>Have a coupon?</span>
              <button className="text-blue-600 hover:text-blue-800 font-medium">
                Apply
              </button>
            </div>
          </div>

          <button
            className="w-full bg-blue-600 text-white py-3 px-6 rounded-lg hover:bg-blue-700 transition-colors font-medium text-lg"
            onClick={handleCheckout}
            disabled={cartItems.length === 0}
          >
            Proceed to Checkout
          </button>

          <button
            onClick={handleContinueShopping}
            className="w-full mt-3 bg-gray-200 text-gray-800 py-2 px-6 rounded-lg hover:bg-gray-300 transition-colors"
          >
            Continue Shopping
          </button>
        </div>
      </div>
    </div>
  );
}

export default AddCarts;
