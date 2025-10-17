import React, { useState } from "react";

function OrderTracking() {
  const [orderId, setOrderId] = useState("");
  const [orderStatus, setOrderStatus] = useState(null);

  const orderSteps = [
    {
      id: 1,
      title: "Order Placed",
      icon: "📋",
      description: "Order has been confirmed",
    },
    {
      id: 2,
      title: "Processing",
      icon: "⚙️",
      description: "Order is being prepared",
    },
    { id: 3, title: "Shipped", icon: "📦", description: "Order is on its way" },
    {
      id: 4,
      title: "Delivered",
      icon: "✅",
      description: "Order has been delivered",
    },
  ];

  const mockOrderStatus = {
    orderId: "ORD123456789",
    currentStep: 2,
    estimatedDelivery: "2024-01-15",
    items: [
      { name: "Product 1", quantity: 2, price: 299.99 },
      { name: "Product 2", quantity: 1, price: 199.99 },
    ],
    totalAmount: 799.97,
    shippingAddress: "123 Main St, City, State - 123456",
  };

  const handleTrackOrder = () => {
    if (orderId.trim()) {
      // Simulate API call
      setTimeout(() => {
        setOrderStatus(mockOrderStatus);
      }, 1000);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 py-8">
      <div className="max-w-4xl mx-auto px-4">
        <div className="bg-white rounded-xl shadow-lg p-8">
          <h2 className="text-3xl font-bold mb-8 text-center">
            📦 Track Your Order
          </h2>

          {/* Order ID Input */}
          <div className="mb-8">
            <div className="flex gap-4">
              <input
                type="text"
                placeholder="Enter Order ID"
                className="flex-1 p-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                value={orderId}
                onChange={(e) => setOrderId(e.target.value)}
              />
              <button
                onClick={handleTrackOrder}
                className="px-6 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
              >
                Track Order
              </button>
            </div>
          </div>

          {/* Order Status */}
          {orderStatus && (
            <div className="space-y-6">
              {/* Order Details */}
              <div className="bg-gray-50 p-6 rounded-lg">
                <h3 className="text-xl font-semibold mb-4">
                  Order Information
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <p className="text-gray-600">Order ID</p>
                    <p className="font-semibold">{orderStatus.orderId}</p>
                  </div>
                  <div>
                    <p className="text-gray-600">Estimated Delivery</p>
                    <p className="font-semibold">
                      {orderStatus.estimatedDelivery}
                    </p>
                  </div>
                  <div>
                    <p className="text-gray-600">Total Amount</p>
                    <p className="font-semibold">
                      ₹{orderStatus.totalAmount.toFixed(2)}
                    </p>
                  </div>
                  <div>
                    <p className="text-gray-600">Shipping Address</p>
                    <p className="font-semibold">
                      {orderStatus.shippingAddress}
                    </p>
                  </div>
                </div>
              </div>

              {/* Progress Bar */}
              <div className="bg-gray-50 p-6 rounded-lg">
                <h3 className="text-xl font-semibold mb-6">Order Progress</h3>
                <div className="space-y-6">
                  {orderSteps.map((step) => (
                    <div key={step.id} className="flex items-center">
                      <div
                        className={`flex items-center justify-center w-12 h-12 rounded-full border-2 transition-all ${
                          orderStatus.currentStep >= step.id
                            ? "bg-green-500 border-green-500 text-white"
                            : "bg-white border-gray-300 text-gray-500"
                        }`}
                      >
                        <span className="text-lg">{step.icon}</span>
                      </div>
                      <div className="ml-4 flex-1">
                        <h4
                          className={`font-semibold ${
                            orderStatus.currentStep >= step.id
                              ? "text-green-600"
                              : "text-gray-500"
                          }`}
                        >
                          {step.title}
                        </h4>
                        <p className="text-sm text-gray-600">
                          {step.description}
                        </p>
                      </div>
                      {orderStatus.currentStep > step.id && (
                        <div className="text-green-500">
                          <svg
                            className="w-6 h-6"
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
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Order Items */}
              <div className="bg-gray-50 p-6 rounded-lg">
                <h3 className="text-xl font-semibold mb-4">Order Items</h3>
                <div className="space-y-3">
                  {orderStatus.items.map((item, index) => (
                    <div
                      key={index}
                      className="flex justify-between items-center border-b pb-2"
                    >
                      <div>
                        <p className="font-medium">{item.name}</p>
                        <p className="text-sm text-gray-600">
                          Quantity: {item.quantity}
                        </p>
                      </div>
                      <p className="font-semibold">₹{item.price.toFixed(2)}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* No Order Status */}
          {!orderStatus && orderId && (
            <div className="text-center py-8">
              <p className="text-gray-600">
                Enter an order ID to track your order
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default OrderTracking;
