import React, { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { onAuthStateChanged } from "firebase/auth";
import { doc, setDoc, serverTimestamp } from "firebase/firestore";
import { auth, db } from "../../firebaseConfig";

function OrderItem() {
  const location = useLocation();
  const navigate = useNavigate();
  const { cartItems = [], totalAmount = 0 } = location.state || {};

  const [currentStep, setCurrentStep] = useState(1);
  const [orderDetails, setOrderDetails] = useState({
    fristName: "",
    lestName: "",
    email: "",
    phone: "",
    address: "",
    city: "",
    state: "",
    pincode: "",
    isDefault: false,
  });
  const [paymentMethod, setPaymentMethod] = useState("card");
  const [cardDetails, setCardDetails] = useState({
    name: "",
    number: "",
    expiry: "",
    cvv: "",
  });
  const [upiId, setUpiId] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [user, setUser] = useState(null);

  const steps = [
    { id: 1, title: "Order Details", icon: "📋" },
    { id: 2, title: "Delivery Address", icon: "📍" },
    { id: 3, title: "Payment Method", icon: "💳" },
    { id: 4, title: "Review & Confirm", icon: "✅" },
  ];

  const handleNext = () => {
    if (currentStep < steps.length) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handlePrev = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleInputChange = (field, value) => {
    setOrderDetails((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const validateStep = () => {
    switch (currentStep) {
      case 1:
        return (
          orderDetails.fristName &&
          orderDetails.lestName &&
          orderDetails.email &&
          orderDetails.phone
        );
      case 2:
        return (
          orderDetails.addressLine1 &&
          orderDetails.city &&
          orderDetails.state &&
          orderDetails.pincode
        );
      case 3:
        if (paymentMethod === "card") {
          return (
            cardDetails.name &&
            cardDetails.number &&
            cardDetails.expiry &&
            cardDetails.cvv
          );
        } else if (paymentMethod === "upi") {
          return upiId;
        }
        return true; // COD doesn't need validation
      default:
        return true;
    }
  };

  // Check authentication state
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (u) => {
      setUser(u);
    });
    return () => unsubscribe();
  }, []);

  const handlePlaceOrder = async () => {
    if (!user) {
      alert("Please log in to place an order");
      navigate("/login");
      return;
    }

    setIsProcessing(true);

    try {
      // Generate order ID
      const orderId = "ORD" + Date.now().toString().slice(-9);

      // Prepare order data
      const orderData = {
        orderId,
        userId: user.uid,
        userEmail: user.email,
        orderDetails: {
          ...orderDetails,
          name: `${orderDetails.fristName} ${orderDetails.lestName}`,
        },
        items: cartItems.map((item) => ({
          ...item,
          returnStatus: null,
          returnDate: null,
        })),
        totalAmount,
        paymentMethod,
        paymentDetails:
          paymentMethod === "card"
            ? cardDetails
            : paymentMethod === "upi"
            ? { upiId }
            : { method: "COD" },
        status: "Ordered",
        orderDate: new Date().toISOString(),
        estimatedDelivery: new Date(
          Date.now() + 5 * 24 * 60 * 60 * 1000
        ).toISOString(), // 5 days from now
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };

      // Store order in Firebase
      console.log("Storing order in Firebase:", orderData);
      await setDoc(doc(db, "users", user.uid, "orders", orderId), orderData);
      console.log("Order stored successfully with ID:", orderId);

      setIsProcessing(false);

      // Navigate to success page with order details
      navigate("/order-success", {
        state: {
          orderId,
          orderDetails: orderData.orderDetails,
          cartItems,
          totalAmount,
        },
      });
    } catch (error) {
      console.error("Error placing order:", error);
      setIsProcessing(false);
      alert("Failed to place order. Please try again.");
    }
  };

  const renderStepContent = () => {
    switch (currentStep) {
      case 1:
        return (
          <div className="space-y-4">
            <h3 className="text-xl font-semibold mb-4">Personal Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <input
                type="text"
                placeholder="Frist Name"
                className="p-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                value={orderDetails.fristName}
                onChange={(e) => handleInputChange("fristName", e.target.value)}
              />
              <input
                type="text"
                placeholder="Lest Name"
                className="p-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                value={orderDetails.lestName}
                onChange={(e) => handleInputChange("lestName", e.target.value)}
              />
              <input
                type="email"
                placeholder="Email Address"
                className="p-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                value={orderDetails.email}
                onChange={(e) => handleInputChange("email", e.target.value)}
              />
              <input
                type="tel"
                placeholder="Phone Number"
                className="p-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                value={orderDetails.phone}
                onChange={(e) => handleInputChange("phone", e.target.value)}
              />
            </div>
          </div>
        );

      case 2:
        return (
          <div className="space-y-4">
            <h3 className="text-xl font-semibold mb-4">Delivery Address</h3>
            <textarea
              placeholder="House no, Street, Area, Colony"
              rows="2"
              className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              value={orderDetails.addressLine1}
              onChange={(e) =>
                handleInputChange("addressLine1", e.target.value)
              }
            />
            <textarea
              placeholder="Landmark"
              rows="2"
              className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              value={orderDetails.addressLine2}
              onChange={(e) =>
                handleInputChange("addressLine2", e.target.value)
              }
            />
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <input
                type="text"
                placeholder="City"
                className="p-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                value={orderDetails.city}
                onChange={(e) => handleInputChange("city", e.target.value)}
              />
              <input
                type="text"
                placeholder="State"
                className="p-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                value={orderDetails.state}
                onChange={(e) => handleInputChange("state", e.target.value)}
              />
              <input
                type="text"
                placeholder="Pincode"
                className="p-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                value={orderDetails.pincode}
                onChange={(e) => handleInputChange("pincode", e.target.value)}
              />
              <div className="flex gap-2">
                <input type="radio" name="address" id="address" />
                <label htmlFor="address">Home</label>
                <input type="radio" name="address" id="address" />
                <label htmlFor="address">Office</label>
                <input type="radio" name="address" id="address" />
                <label htmlFor="address">Other</label>
              </div>
            </div>
            <div>
              <label>
                <input
                  type="checkbox"
                  name="isDefault"
                  checked={orderDetails.isDefault}
                  onChange={(e) =>
                    handleInputChange("isDefault", e.target.checked)
                  }
                />
                Set as default address
              </label>
            </div>
          </div>
        );

      case 3:
        return (
          <div className="space-y-4">
            <h3 className="text-xl font-semibold mb-4">Payment Method</h3>
            <div className="flex gap-4 mb-6">
              {["card", "upi", "cod"].map((option) => (
                <button
                  key={option}
                  onClick={() => setPaymentMethod(option)}
                  className={`px-3 py-2 rounded-lg rounded-sm border-2 transition-all ${
                    paymentMethod === option
                      ? "border-blue-500 bg-blue-50 text-blue-700"
                      : "border-gray-300 hover:border-gray-400"
                  }`}
                >
                  {option.toUpperCase()}
                </button>
              ))}
            </div>

            {paymentMethod === "card" && (
              <div className="space-y-4">
                <input
                  type="text"
                  placeholder="Cardholder Name"
                  className="w-full p-3 my-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  value={cardDetails.name}
                  onChange={(e) =>
                    setCardDetails({ ...cardDetails, name: e.target.value })
                  }
                />
                <input
                  type="text"
                  placeholder="Card Number"
                  maxLength={16}
                  className="w-full p-3 my-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  value={cardDetails.number}
                  onChange={(e) =>
                    setCardDetails({ ...cardDetails, number: e.target.value })
                  }
                />
                <div className="grid grid-cols-2 gap-4">
                  <input
                    type="text"
                    placeholder="MM/YY"
                    className="p-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    value={cardDetails.expiry}
                    onChange={(e) =>
                      setCardDetails({ ...cardDetails, expiry: e.target.value })
                    }
                  />
                  <input
                    type="password"
                    placeholder="CVV"
                    maxLength={3}
                    className="p-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    value={cardDetails.cvv}
                    onChange={(e) =>
                      setCardDetails({ ...cardDetails, cvv: e.target.value })
                    }
                  />
                </div>
              </div>
            )}

            {paymentMethod === "upi" && (
              <input
                type="text"
                placeholder="Enter UPI ID (e.g. name@upi)"
                className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                value={upiId}
                onChange={(e) => setUpiId(e.target.value)}
              />
            )}

            {paymentMethod === "cod" && (
              <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                <p className="text-green-700 font-medium">
                  💰 Cash on Delivery - Pay when you receive your order
                </p>
              </div>
            )}
          </div>
        );

      case 4:
        return (
          <div className="space-y-6">
            <h3 className="text-xl font-semibold mb-4">Order Review</h3>

            {/* Order Summary */}
            <div className="bg-gray-50 p-4 rounded-lg">
              <h4 className="font-semibold mb-3">📦 Order Items</h4>
              <div className="space-y-2">
                {cartItems.map((item, index) => (
                  <div
                    key={index}
                    className="flex justify-between items-center"
                  >
                    <span>
                      {item.brand || item.title} x {item.quantity}
                    </span>
                    <span className="font-medium">
                      ₹{(item.price * item.quantity).toFixed(2)}
                    </span>
                  </div>
                ))}
              </div>
              <div className="border-t mt-3 pt-3">
                <div className="flex justify-between font-bold">
                  <span>Total:</span>
                  <span>₹{parseFloat(totalAmount).toFixed(2)}</span>
                </div>
              </div>
            </div>

            {/* Delivery Details */}
            <div className="bg-gray-50 p-4 rounded-lg">
              <h4 className="font-semibold mb-3">📍 Delivery Address</h4>
              <p className="text-gray-700">
                {orderDetails.name}
                <br />
                {orderDetails.address}
                <br />
                {orderDetails.city}, {orderDetails.state} -{" "}
                {orderDetails.pincode}
                <br />
                📞 {orderDetails.phone}
              </p>
            </div>

            {/* Payment Method */}
            <div className="bg-gray-50 p-4 rounded-lg">
              <h4 className="font-semibold mb-3">💳 Payment Method</h4>
              <p className="text-gray-700">
                {paymentMethod.toUpperCase()}
                {paymentMethod === "card" &&
                  cardDetails.name &&
                  ` - ${cardDetails.name}`}
                {paymentMethod === "upi" && upiId && ` - ${upiId}`}
              </p>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 py-8">
      <div className="max-w-4xl mx-auto px-4">
        {/* Progress Bar */}
        <div className="bg-white rounded-xl shadow-lg p-6 mb-8">
          <div className="flex items-center justify-between mb-8">
            {steps.map((step, index) => (
              <div key={step.id} className="flex items-center">
                <div
                  className={`flex items-center justify-center w-12 h-12 rounded-full border-2 transition-all ${
                    currentStep >= step.id
                      ? "bg-blue-500 border-blue-500 text-white"
                      : "bg-white border-gray-300 text-gray-500"
                  }`}
                >
                  <span className="text-lg">{step.icon}</span>
                </div>
                <div className="ml-3">
                  <p
                    className={`text-sm font-medium ${
                      currentStep >= step.id ? "text-blue-600" : "text-gray-500"
                    }`}
                  >
                    {step.title}
                  </p>
                </div>
                {index < steps.length - 1 && (
                  <div
                    className={`w-16 h-0.5 mx-4 ${
                      currentStep > step.id ? "bg-blue-500" : "bg-gray-300"
                    }`}
                  />
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Step Content */}
        <div className="bg-white rounded-xl shadow-lg p-8">
          {renderStepContent()}

          {/* Navigation Buttons */}
          <div className="flex justify-between mt-8 pt-6 border-t">
            <button
              onClick={handlePrev}
              disabled={currentStep === 1}
              className={`px-6 py-3 rounded-lg border transition-all ${
                currentStep === 1
                  ? "border-gray-300 text-gray-400 cursor-not-allowed"
                  : "border-gray-300 text-gray-700 hover:border-gray-400"
              }`}
            >
              ← Previous
            </button>

            {currentStep < steps.length ? (
              <button
                onClick={handleNext}
                disabled={!validateStep()}
                className={`px-6 py-3 rounded-lg transition-all ${
                  validateStep()
                    ? "bg-blue-500 text-white hover:bg-blue-600"
                    : "bg-gray-300 text-gray-500 cursor-not-allowed"
                }`}
              >
                Next →
              </button>
            ) : (
              <button
                onClick={handlePlaceOrder}
                disabled={isProcessing || !validateStep()}
                className={`px-8 py-3 rounded-lg transition-all ${
                  isProcessing || !validateStep()
                    ? "bg-gray-300 text-gray-500 cursor-not-allowed"
                    : "bg-green-500 text-white hover:bg-green-600"
                }`}
              >
                {isProcessing ? "Processing..." : "Place Order"}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default OrderItem;
