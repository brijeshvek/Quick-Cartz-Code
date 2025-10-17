import React, { useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { onAuthStateChanged } from "firebase/auth";
import { doc, setDoc } from "firebase/firestore";
import { auth, db } from "../../firebaseConfig";

function OrderSuccess() {
  const location = useLocation();
  const navigate = useNavigate();
  const { orderId, orderDetails, cartItems, totalAmount } =
    location.state || {};

  const handleTrackOrder = () => {
    navigate("/track-order", { state: { orderId } });
  };

  const handleContinueShopping = () => {
    navigate("/");
  };

  // Store order in global orders collection for admin access
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user && orderId) {
        try {
          // Also store in global orders collection for admin access
          const globalOrderData = {
            orderId,
            userId: user.uid,
            userEmail: user.email,
            orderDetails,
            cartItems,
            totalAmount,
            status: "Ordered",
            orderDate: new Date().toISOString(),
            createdAt: new Date().toISOString(),
          };

          await setDoc(doc(db, "orders", orderId), globalOrderData);
        } catch (error) {
          console.error("Error storing global order:", error);
        }
      }
    });
    return () => unsubscribe();
  }, [orderId, orderDetails, cartItems, totalAmount]);

  return (
    <div className="min-h-screen bg-gray-100 py-8">
      <div className="max-w-2xl mx-auto px-4">
        <div className="bg-white rounded-xl shadow-lg p-8 text-center">
          {/* Success Icon */}
          <div className="mb-6">
            <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg
                className="w-12 h-12 text-green-500"
                fill="currentColor"
                viewBox="0 0 20 20"
              >
                <path
                  fillRule="evenodd"
                  d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                  clipRule="evenodd"
                />
              </svg>
            </div>
            <h1 className="text-3xl font-bold text-gray-800 mb-2">
              Order Placed Successfully!
            </h1>
            <p className="text-gray-600">Thank you for your purchase</p>
          </div>

          {/* Order ID */}
          {orderId && (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
              <h3 className="font-semibold text-blue-800 mb-2">Order ID</h3>
              <p className="text-2xl font-mono text-blue-600">{orderId}</p>
              <p className="text-sm text-blue-600 mt-2">
                Save this ID to track your order
              </p>
            </div>
          )}

          {/* Order Summary */}
          {cartItems && cartItems.length > 0 && (
            <div className="bg-gray-50 rounded-lg p-6 mb-6 text-left">
              <h3 className="font-semibold text-lg mb-4">Order Summary</h3>
              <div className="space-y-3">
                {cartItems.map((item, index) => (
                  <div
                    key={index}
                    className="flex justify-between items-center"
                  >
                    <div>
                      <p className="font-medium">{item.brand || item.title}</p>
                      <p className="text-sm text-gray-600">
                        Quantity: {item.quantity}
                      </p>
                    </div>
                    <p className="font-semibold">
                      ₹{(item.price * item.quantity).toFixed(2)}
                    </p>
                  </div>
                ))}
                <div className="border-t pt-3">
                  <div className="flex justify-between font-bold text-lg">
                    <span>Total:</span>
                    <span>₹{parseFloat(totalAmount).toFixed(2)}</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Delivery Information */}
          {orderDetails && (
            <div className="bg-gray-50 rounded-lg p-6 mb-6 text-left">
              <h3 className="font-semibold text-lg mb-4">
                Delivery Information
              </h3>
              <div className="space-y-2 text-gray-700">
                <p>
                  <strong>Name:</strong> {orderDetails.name}
                </p>
                <p>
                  <strong>Phone:</strong> {orderDetails.phone}
                </p>
                <p>
                  <strong>Address:</strong> {orderDetails.address}
                </p>
                <p>
                  <strong>City:</strong> {orderDetails.city},{" "}
                  {orderDetails.state} - {orderDetails.pincode}
                </p>
              </div>
            </div>
          )}

          {/* Estimated Delivery */}
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
            <h3 className="font-semibold text-yellow-800 mb-2">
              📦 Estimated Delivery
            </h3>
            <p className="text-yellow-700">
              Your order will be delivered within 3-5 business days
            </p>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-4">
            <button
              onClick={handleTrackOrder}
              className="flex-1 bg-blue-500 text-white py-3 px-6 rounded-lg font-semibold hover:bg-blue-600 transition-colors"
            >
              Track Order
            </button>
            <button
              onClick={handleContinueShopping}
              className="flex-1 bg-gray-800 text-white py-3 px-6 rounded-lg font-semibold hover:bg-gray-900 transition-colors"
            >
              Continue Shopping
            </button>
          </div>

          {/* Additional Information */}
          <div className="mt-8 pt-6 border-t">
            <h4 className="font-semibold mb-3">What's Next?</h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm text-gray-600">
              <div className="text-center">
                <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-2">
                  <span className="text-blue-600">1</span>
                </div>
                <p>Order Confirmation</p>
              </div>
              <div className="text-center">
                <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-2">
                  <span className="text-blue-600">2</span>
                </div>
                <p>Processing & Shipping</p>
              </div>
              <div className="text-center">
                <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-2">
                  <span className="text-blue-600">3</span>
                </div>
                <p>Delivery</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default OrderSuccess;
