import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { onAuthStateChanged } from "firebase/auth";
import {
  doc,
  getDoc,
  collection,
  getDocs,
  updateDoc,
} from "firebase/firestore";
import { auth, db } from "../../firebaseConfig";

function ReturnOrder() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);
  const [error, setError] = useState(null);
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

      console.log("Fetching return orders for user:", userId);

      // Fetch orders from the user's orders collection
      const ordersRef = collection(db, "users", userId, "orders");
      const ordersSnapshot = await getDocs(ordersRef);

      const userOrders = [];
      ordersSnapshot.forEach((doc) => {
        const orderData = doc.data();
        console.log("Order data for return check:", orderData);

        // Only include delivered orders or orders with return requests
        if (
          orderData.status === "Delivered" ||
          orderData.items?.some((item) => item.returnStatus)
        ) {
          console.log("Including order for returns:", orderData.orderId);
          userOrders.push({
            id: doc.id,
            ...orderData,
          });
        }
      });

      console.log("Returnable orders found:", userOrders.length);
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
              onClick={() => (window.location.href = "/login")}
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

  if (orders.length === 0) {
    return (
      <div className="p-6 bg-gray-100 min-h-screen">
        <div className="flex justify-center items-center h-64">
          <div className="text-center">
            <h2 className="text-xl font-bold mb-4">No Returnable Orders</h2>
            <p className="text-gray-600 mb-4">
              You don't have any delivered orders that can be returned.
            </p>
            <button
              onClick={() => navigate("/orders")}
              className="bg-black text-white px-6 py-2 rounded hover:bg-gray-800"
            >
              View All Orders
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="p-6 bg-gray-100 min-h-screen">
        {orders.map((order) => (
          <div
            key={order.id}
            className="bg-white shadow rounded p-4 mb-6 border-l-4 border-green-600"
          >
            <div className="flex justify-between text-sm text-gray-600 mb-2">
              <span>Order ID: {order.orderId || order.id}</span>
              <span>
                Date: {new Date(order.orderDate).toLocaleDateString()}
              </span>
              <span>Status: {order.status}</span>
            </div>
            <div className="m-4">
              {order.items.map((item) => (
                <div
                  key={item.id}
                  className=" my-3 items-center border p-3 rounded"
                >
                  <div className="flex mx-2">
                    <img
                      src={item.img_url || item.img}
                      alt={item.title || item.brand}
                      className="w-16 h-16 object-cover "
                    />
                    <div className="mx-5">
                      <h4 className="font-medium">
                        {item.brand || item.title}
                      </h4>
                      <p className="text-sm text-gray-600">
                        {item.description || "No description available"}
                      </p>
                      <p className="text-sm text-gray-600">
                        Qty: {item.quantity} | ₹{item.price}
                      </p>
                    </div>
                  </div>
                  <div className="flex-grow">
                    <div className="flex gap-2 mt-2">
                      <button className="text-blue-600 text-sm border rounded px-4 py-2">
                        Track
                      </button>
                      <button
                        className="text-red-600 text-sm border rounded px-4 py-2"
                        onClick={() => handleReturn(order.id, item.id)}
                        disabled={item.returnStatus === "Return Requested"}
                      >
                        {item.returnStatus === "Return Requested"
                          ? "Return Requested"
                          : "Return"}
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="text-right mt-3 font-bold text-lg">
              Total: ₹{order.total}
            </div>
          </div>
        ))}
      </div>
    </>
  );
}

export default ReturnOrder;
