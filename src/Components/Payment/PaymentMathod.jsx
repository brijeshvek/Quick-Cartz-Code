import React, { useState } from "react";
import { useLocation } from "react-router-dom";

function PaymentMethod() {
  const location = useLocation();
  const { cartItems = [], totalAmount = 0 } = location.state || {};

  const [method, setMethod] = useState("card");
  const [cardDetails, setCardDetails] = useState({
    name: "",
    number: "",
    expiry: "",
    cvv: "",
  });
  const [upiId, setUpiId] = useState("");

  const handlePlaceOrder = () => {
    alert("✅ Payment Successful!\nThank you for your order.");
    // TODO: Redirect to success page or clear cart
  };

  return (
    <div className="min-h-screen bg-gray-100 p-6 flex justify-center">
      <div className="w-full max-w-4xl bg-white shadow-xl rounded-xl p-8">
        <h2 className="text-3xl font-bold mb-6 border-b pb-4 text-center">
          💳 Checkout & Payment
        </h2>

        {/* Order Summary */}
        <div className="mb-6">
  <h4 className="text-xl font-semibold mb-4">🧾 Order Summary</h4>
  <div className="space-y-2 mb-4">
    {cartItems.length > 0 ? (
      cartItems.map((item, index) => (
        <div
          key={index}
          className="flex justify-between items-center border-b pb-2"
        >
          <div className="text-gray-700">
            {item.brand || item.title} x {item.quantity}
          </div>
          <div className="font-medium">
            ₹{(item.price * item.quantity).toFixed(2)}
          </div>
        </div>
      ))
    ) : (
      <p className="text-gray-500">No items in cart.</p>
    )}
  </div>
  <div className="flex justify-between text-sm text-gray-600">
    <span>Shipping:</span>
    <span>₹0.00</span>
  </div>
  <div className="flex justify-between text-xl font-bold mt-2">
    <span>Total:</span>
    <span>₹{parseFloat(totalAmount).toFixed(2)}</span>
  </div>
</div>


        {/* Payment Method */}
        <div className="mb-6">
          <h4 className="text-xl font-semibold mb-2">Select Payment Method</h4>
          <div className="flex gap-4 mb-4">
            {["card", "upi", "cod"].map((option) => (
              <button
                key={option}
                onClick={() => setMethod(option)}
                className={`px-5 py-2 rounded border transition ${
                  method === option
                    ? "bg-black text-white"
                    : "bg-white text-gray-800"
                }`}
              >
                {option.toUpperCase()}
              </button>
            ))}
          </div>

          {/* Payment Details */}
          {method === "card" && (
            <div className="grid gap-4">
              <input
                type="text"
                placeholder="Cardholder Name"
                className="p-3 border rounded"
                value={cardDetails.name}
                onChange={(e) =>
                  setCardDetails({ ...cardDetails, name: e.target.value })
                }
              />
              <input
                type="text"
                placeholder="Card Number"
                maxLength={16}
                className="p-3 border rounded"
                value={cardDetails.number}
                onChange={(e) =>
                  setCardDetails({ ...cardDetails, number: e.target.value })
                }
              />
              <div className="flex gap-4">
                <input
                  type="text"
                  placeholder="MM/YY"
                  className="w-1/2 p-3 border rounded"
                  value={cardDetails.expiry}
                  onChange={(e) =>
                    setCardDetails({ ...cardDetails, expiry: e.target.value })
                  }
                />
                <input
                  type="password"
                  placeholder="CVV"
                  maxLength={3}
                  className="w-1/2 p-3 border rounded"
                  value={cardDetails.cvv}
                  onChange={(e) =>
                    setCardDetails({ ...cardDetails, cvv: e.target.value })
                  }
                />
              </div>
            </div>
          )}

          {method === "upi" && (
            <input
              type="text"
              placeholder="Enter your UPI ID (e.g. name@upi)"
              className="w-full p-3 border rounded"
              value={upiId}
              onChange={(e) => setUpiId(e.target.value)}
            />
          )}

          {method === "cod" && (
            <p className="text-green-600 font-medium mt-4">
              You will pay in cash upon delivery.
            </p>
          )}
        </div>

        {/* Place Order Button */}
        <button
          onClick={handlePlaceOrder}
          className="w-full bg-black text-white py-3 rounded-lg font-semibold text-lg hover:bg-gray-800 transition"
        >
          ✅ Place Order
        </button>
      </div>
    </div>
  );
}

export default PaymentMethod;
