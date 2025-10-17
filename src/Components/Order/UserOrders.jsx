import React, { useState, useEffect } from "react";
import { onAuthStateChanged } from "firebase/auth";
import {
  doc,
  getDoc,
  collection,
  getDocs,
  updateDoc,
} from "firebase/firestore";
import { auth, db } from "../../firebaseConfig";
import { useNavigate } from "react-router-dom";

function UserOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);
  const [error, setError] = useState(null);
  const [filterStatus, setFilterStatus] = useState("all");
  const navigate = useNavigate();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (u) => {
      setUser(u);
      if (u) {
        fetchUserOrders(u.uid);
      } else {
        setOrders([]);
        setLoading(false);
      }
    });
    return () => unsubscribe();
  }, []);

  const fetchUserOrders = async (userId) => {
    try {
      setLoading(true);
      setError(null);

      console.log("Fetching orders for user:", userId);

      // Fetch orders from the user's orders collection
      const ordersRef = collection(db, "users", userId, "orders");
      const ordersSnapshot = await getDocs(ordersRef);

      const userOrders = [];
      ordersSnapshot.forEach((doc) => {
        const orderData = doc.data();
        console.log("Order data:", orderData);
        userOrders.push({
          id: doc.id,
          ...orderData,
        });
      });

      console.log("Total orders found:", userOrders.length);

      // Sort orders by date (newest first)
      userOrders.sort((a, b) => new Date(b.orderDate) - new Date(a.orderDate));
      setOrders(userOrders);
    } catch (error) {
      console.error("Error fetching orders:", error);
      setError("Failed to load orders. Please try again later.");
    } finally {
      setLoading(false);
    }
  };

  const handleReturn = async (orderId, itemId) => {
    if (!user) return;

    try {
      // Update the order status to "Return Requested"
      const orderRef = doc(db, "users", user.uid, "orders", orderId);
      const orderDoc = await getDoc(orderRef);

      if (orderDoc.exists()) {
        const orderData = orderDoc.data();
        const updatedItems = orderData.items.map((item) =>
          item.id === itemId
            ? {
                ...item,
                returnStatus: "Return Requested",
                returnDate: new Date().toISOString(),
              }
            : item
        );

        await updateDoc(orderRef, {
          items: updatedItems,
          updatedAt: new Date().toISOString(),
        });

        // Refresh orders
        fetchUserOrders(user.uid);
      }
    } catch (error) {
      console.error("Error requesting return:", error);
      setError("Failed to request return. Please try again.");
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "Ordered":
        return "bg-blue-100 text-blue-800";
      case "Processing":
        return "bg-yellow-100 text-yellow-800";
      case "Shipped":
        return "bg-purple-100 text-purple-800";
      case "Delivered":
        return "bg-green-100 text-green-800";
      case "Cancelled":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const filteredOrders =
    filterStatus === "all"
      ? orders
      : orders.filter((order) => order.status === filterStatus);

  if (loading) {
    return (
      <div className="p-6 bg-gray-100 min-h-screen">
        <div className="flex justify-center items-center h-64">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-black mx-auto"></div>
            <p className="mt-4 text-gray-600">Loading orders...</p>
          </div>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="p-6 bg-gray-100 min-h-screen">
        <div className="flex justify-center items-center h-64">
          <div className="text-center">
            <h2 className="text-xl font-bold mb-4">Authentication Required</h2>
            <p className="text-gray-600 mb-4">
              Please log in to view your orders.
            </p>
            <button
              onClick={() => navigate("/login")}
              className="bg-black text-white px-6 py-2 rounded hover:bg-gray-800"
            >
              Go to Login
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 bg-gray-100 min-h-screen">
        <div className="flex justify-center items-center h-64">
          <div className="text-center">
            <p className="text-red-600 mb-4">{error}</p>
            <button
              onClick={() => fetchUserOrders(user.uid)}
              className="bg-black text-white px-4 py-2 rounded hover:bg-gray-800"
            >
              Try Again
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 bg-gray-100 min-h-screen">
      <div className="max-w-6xl mx-auto">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-800 mb-4">My Orders</h1>

          {/* Filter Buttons */}
          <div className="flex flex-wrap gap-2 mb-6">
            {[
              "all",
              "Ordered",
              "Processing",
              "Shipped",
              "Delivered",
              "Cancelled",
            ].map((status) => (
              <button
                key={status}
                onClick={() => setFilterStatus(status)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  filterStatus === status
                    ? "bg-black text-white"
                    : "bg-white text-gray-700 hover:bg-gray-50 border"
                }`}
              >
                {status === "all" ? "All Orders" : status}
              </button>
            ))}
          </div>
        </div>

        {filteredOrders.length === 0 ? (
          <div className="bg-white rounded-lg shadow p-8 text-center">
            <h2 className="text-xl font-bold mb-4">No Orders Found</h2>
            <p className="text-gray-600 mb-6">
              {filterStatus === "all"
                ? "You haven't placed any orders yet."
                : `No ${filterStatus.toLowerCase()} orders found.`}
            </p>
            <button
              onClick={() => navigate("/")}
              className="bg-black text-white px-6 py-2 rounded hover:bg-gray-800"
            >
              Start Shopping
            </button>
          </div>
        ) : (
          <div className="space-y-6">
            {filteredOrders.map((order) => (
              <div
                key={order.id}
                className="bg-white shadow rounded-lg p-6 border-l-4 border-blue-600"
              >
                {/* Order Header */}
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="text-lg font-semibold text-gray-800">
                      Order #{order.orderId}
                    </h3>
                    <p className="text-sm text-gray-600">
                      Placed on {new Date(order.orderDate).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="text-right">
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(
                        order.status
                      )}`}
                    >
                      {order.status}
                    </span>
                    <p className="text-lg font-bold text-gray-800 mt-1">
                      ₹{order.totalAmount}
                    </p>
                  </div>
                </div>

                {/* Order Items */}
                <div className="space-y-4">
                  {order.items.map((item, index) => (
                    <div
                      key={index}
                      className="flex items-center border rounded-lg p-4"
                    >
                      <img
                        src={item.img_url || item.img}
                        alt={item.title || item.brand}
                        className="w-16 h-16 object-cover rounded"
                      />
                      <div className="ml-4 flex-1">
                        <h4 className="font-medium text-gray-800">
                          {item.brand || item.title}
                        </h4>
                        <p className="text-sm text-gray-600">
                          Quantity: {item.quantity} | ₹{item.price}
                        </p>
                        {item.returnStatus && (
                          <span className="inline-block mt-1 px-2 py-1 bg-orange-100 text-orange-800 text-xs rounded">
                            {item.returnStatus}
                          </span>
                        )}
                      </div>
                      <div className="flex gap-2">
                        <button
                          className="text-blue-600 text-sm border border-blue-600 rounded px-3 py-1 hover:bg-blue-50"
                          onClick={() =>
                            navigate(`/track-order`, {
                              state: { orderId: order.orderId },
                            })
                          }
                        >
                          Track
                        </button>
                        {order.status === "Delivered" && !item.returnStatus && (
                          <button
                            className="text-red-600 text-sm border border-red-600 rounded px-3 py-1 hover:bg-red-50"
                            onClick={() => handleReturn(order.id, item.id)}
                          >
                            Return
                          </button>
                        )}
                        {item.returnStatus === "Return Requested" && (
                          <span className="text-orange-600 text-sm border border-orange-600 rounded px-3 py-1">
                            Return Requested
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Order Details */}
                <div className="mt-4 pt-4 border-t">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                    <div>
                      <h5 className="font-medium text-gray-700 mb-2">
                        Delivery Address
                      </h5>
                      <p className="text-gray-600">
                        {order.orderDetails?.name}
                        <br />
                        {order.orderDetails?.addressLine1}
                        <br />
                        {order.orderDetails?.city}, {order.orderDetails?.state}{" "}
                        - {order.orderDetails?.pincode}
                      </p>
                    </div>
                    <div>
                      <h5 className="font-medium text-gray-700 mb-2">
                        Payment Method
                      </h5>
                      <p className="text-gray-600">
                        {order.paymentMethod?.toUpperCase()}
                        {order.paymentDetails?.upiId &&
                          ` - ${order.paymentDetails.upiId}`}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
export default UserOrders;
