import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { db } from "../../firebaseConfig";
import { collection, getDocs } from "firebase/firestore";
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "../../firebaseConfig";
import { doc, setDoc, getDoc } from "firebase/firestore";

function Itemsproducts({ addToCart, likedItems, setLikedItems, searchQuery }) {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [user, setUser] = useState(null);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [showSuccessMessage, setShowSuccessMessage] = useState("");
  const [loadingItem, setLoadingItem] = useState(null);
  const { categoryName } = useParams();
  const navigate = useNavigate();

  // Check authentication state
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        setError(null);

        const productsCollection = collection(db, "categories");
        const productsSnapshot = await getDocs(productsCollection);

        const productsData = [];
        productsSnapshot.forEach((doc) => {
          productsData.push({
            id: doc.id,
            ...doc.data(),
          });
        });

        // Correctly map products grouped by category
        const categoriesMap = {};
        productsData.forEach((doc) => {
          const category = doc.category || "Uncategorized";
          if (!categoriesMap[category]) {
            categoriesMap[category] = [];
          }

          if (Array.isArray(doc.products)) {
            doc.products.forEach((product) => {
              categoriesMap[category].push(product);
            });
          }
        });

        const categoriesArray = Object.keys(categoriesMap).map((category) => ({
          category,
          products: categoriesMap[category],
        }));

        setCategories(categoriesArray);
      } catch (error) {
        console.error("Error fetching product data:", error);
        setError("Failed to load products. Please try again later.");
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  // Listen for auth state changes and load likes
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (u) => {
      setUser(u);
      if (u) {
        const userDoc = await getDoc(doc(db, "users", u.uid));
        setLikedItems(userDoc.exists() ? userDoc.data().likedItems || [] : []);
      } else {
        setLikedItems([]);
      }
    });
    return () => unsubscribe();
  }, []);

  // Save likes to Firestore when they change
  useEffect(() => {
    const currentUser = auth.currentUser;
    if (currentUser && likedItems.length >= 0) {
      setDoc(doc(db, "users", currentUser.uid), { likedItems }, { merge: true })
        .then(() => {
          console.log("Liked items saved to Firebase");
        })
        .catch((error) => {
          console.error("Error saving liked items:", error);
        });
    }
  }, [likedItems]);

  const selectedCategoryProducts =
    categories.find(
      (cat) =>
        cat.category.toLowerCase() ===
        decodeURIComponent(categoryName).toLowerCase()
    )?.products || [];

  const handleProductClick = (item) => {
    navigate(`/product/${item.id}`, { state: { product: item } });
  };

  const toggleLike = (item) => {
    if (!user) {
      setShowLoginModal(true);
      return;
    }

    if (likedItems.includes(item.id)) {
      setLikedItems(likedItems.filter((id) => id !== item.id));
    } else {
      setLikedItems([...likedItems, item.id]);
    }
  };

  const handleAddToCart = async (item) => {
    if (!user) {
      setShowLoginModal(true);
      return;
    }

    setLoadingItem(item.id);
    try {
      // Add to cart with success feedback
      addToCart(item);
      setShowSuccessMessage(`${item.title || item.brand} added to cart!`);

      // Auto-hide success message after 3 seconds
      setTimeout(() => {
        setShowSuccessMessage("");
      }, 3000);
    } catch (error) {
      console.error("Error adding to cart:", error);
      setShowSuccessMessage("Failed to add item to cart. Please try again.");
    } finally {
      setLoadingItem(null);
    }
  };

  const handleBuyNow = async (item) => {
    if (!user) {
      setShowLoginModal(true);
      return;
    }

    setLoadingItem(item.id);
    try {
      // Add item to cart first, then navigate to checkout
      addToCart(item);
      navigate("/checkout", {
        state: {
          cartItems: [{ ...item, quantity: 1 }],
          totalAmount: item.price,
        },
      });
    } catch (error) {
      console.error("Error processing buy now:", error);
      setShowSuccessMessage("Failed to process purchase. Please try again.");
    } finally {
      setLoadingItem(null);
    }
  };

  const filteredProducts = selectedCategoryProducts.filter((item) =>
    (item.brand || item.title || "")
      .toLowerCase()
      .includes((searchQuery || "").toLowerCase())
  );

  if (loading) {
    return (
      <section className="w-full px-4 py-6 bg-gray-100">
        <div className="flex justify-center items-center h-64">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-black mx-auto"></div>
            <p className="mt-4 text-gray-600">Loading products...</p>
          </div>
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section className="w-full px-4 py-6 bg-gray-100">
        <div className="flex justify-center items-center h-64">
          <div className="text-center">
            <p className="text-red-600 mb-4">{error}</p>
            <button
              onClick={() => window.location.reload()}
              className="bg-black text-white px-4 py-2 rounded hover:bg-gray-800"
            >
              Try Again
            </button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="w-full px-4 py-6 bg-gray-100">
      {/* Success Message */}
      {showSuccessMessage && (
        <div className="fixed top-4 right-4 bg-green-500 text-white px-6 py-3 rounded-lg shadow-lg z-50 animate-fade-in">
          <div className="flex items-center gap-2">
            <span>✅</span>
            <span>{showSuccessMessage}</span>
            <button
              onClick={() => setShowSuccessMessage("")}
              className="ml-2 text-white hover:text-gray-200"
            >
              ✕
            </button>
          </div>
        </div>
      )}

      <div className="flex flex-col md:flex-row gap-6">
        {/* Sidebar Filter */}
        <aside className="hidden md:block w-full md:w-1/5 bg-white p-4 rounded shadow mt-4">
          <div className="mb-4">
            <h6 className="font-semibold mb-2">Delivery Day</h6>
            <label className="block mb-1">
              <input type="checkbox" className="mr-2" />
              Get Today
            </label>
            <label className="block mb-1">
              <input type="checkbox" className="mr-2" />
              Get It by Tomorrow
            </label>
            <label className="block">
              <input type="checkbox" className="mr-2" />
              Get It in 2 Days
            </label>
          </div>

          <div className="mb-4">
            <h6 className="font-semibold mb-2">Price</h6>
            <input type="range" min={0} max={100} className="w-full" />
          </div>

          <div className="mb-4">
            <h6 className="font-semibold mb-2">Deals & Discounts</h6>
            <a href="#" className="block text-blue-600 hover:underline">
              All Discounts
            </a>
            <a href="#" className="block text-blue-600 hover:underline">
              Today's Deals
            </a>
          </div>

          <div className="mb-4">
            <h6 className="font-semibold mb-2">Customer Review</h6>
            <a href="#" className="block text-yellow-500">
              &#9734; &#9734; &#9734; &#9734; &#9734; & up
            </a>
          </div>

          <div className="mb-4">
            <h6 className="font-semibold mb-2">Discount</h6>
            {[10, 25, 35, 50, 60, 70].map((d) => (
              <span key={d} className="block text-gray-700">
                {d}% Discount
              </span>
            ))}
          </div>

          <div className="mb-4">
            <h6 className="font-semibold mb-2">Pay On Delivery</h6>
            <span className="block text-gray-700">Pay On Delivery</span>
          </div>
        </aside>

        {/* Product Listing */}
        <main className="w-full md:w-4/5 mt-4">
          {filteredProducts.length === 0 ? (
            <p>No products found in this category.</p>
          ) : (
            <div className="grid grid-cols-1 gap-6 ">
              {filteredProducts.map((item, index) => (
                <div
                  className="bg-white rounded shadow overflow-hidden flex flex-col md:flex-row transition delay-50 duration-300 ease-in-out hover:-translate-y-1 hover:scale-102"
                  key={index}
                >
                  <div className="md:w-1/3 bg-gray-300 p-4 flex items-center justify-center ">
                    <img
                      src={item.img_url || "default.jpg"}
                      alt="Product"
                      className="w-full h-auto object-contain rounded transition delay-150 duration-300 ease-in-out hover:-translate-y-1 hover:scale-110"
                    />
                  </div>
                  <div className="md:w-2/3 p-4 flex flex-col justify-between">
                    <div onClick={() => handleProductClick(item)}>
                      <h5 className="text-lg font-semibold">
                        {item.brand || item.title}
                      </h5>
                      <p className="text-sm text-gray-600 mt-1">
                        {item.description || "No description available."}
                      </p>
                      <div className="flex items-baseline">
                        <p className="text-yellow-500 my-2">
                          &#9734; &#9734; &#9734; &#9734; &#9734;
                        </p>
                        <span className="ml-1">
                          <small>{item.rating || ""}</small>
                        </span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <h5 className="text-xl font-bold text-gray-800">
                          &#x20B9;{item.price}
                        </h5>
                        {item.coupon && (
                          <span className="text-green-600 text-sm">
                            Save &#x20B9;{item.coupon} with coupon
                          </span>
                        )}
                      </div>
                      {item.coupon && (
                        <p className="text-sm mt-1">
                          <mark className="bg-yellow-200">
                            Save &#x20B9;{item.coupon}
                          </mark>{" "}
                          with coupon
                        </p>
                      )}
                      <p className="text-xs mt-1 text-gray-700">
                        Free Delivery <b>Sun, 20 Mar</b>
                      </p>
                      <p className="text-xs text-gray-700">
                        or Fast Delivery <b>Tomorrow, 15 Mar</b>
                      </p>
                    </div>

                    <button onClick={() => toggleLike(item)}>
                      <img
                        src={
                          likedItems.includes(item.id)
                            ? "https://img.icons8.com/ios-filled/50/fa314a/like.png"
                            : "https://img.icons8.com/ios/50/000000/like--v1.png"
                        }
                        alt="like"
                        className="w-6 h-6"
                      />
                    </button>

                    <div className="mt-4 flex gap-4">
                      <button
                        className={`flex-1 px-4 py-2 rounded font-medium transition-all duration-200 ${
                          loadingItem === item.id
                            ? "bg-gray-400 cursor-not-allowed"
                            : "bg-blue-600 text-white hover:bg-blue-700 active:scale-95"
                        }`}
                        onClick={() => handleAddToCart(item)}
                        disabled={loadingItem === item.id}
                      >
                        {loadingItem === item.id ? (
                          <span className="flex items-center justify-center">
                            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                            Adding...
                          </span>
                        ) : (
                          "Add to Cart"
                        )}
                      </button>
                      <button
                        className={`flex-1 px-4 py-2 rounded font-medium transition-all duration-200 ${
                          loadingItem === item.id
                            ? "bg-gray-400 cursor-not-allowed"
                            : "bg-green-600 text-white hover:bg-green-700 active:scale-95"
                        }`}
                        onClick={() => handleBuyNow(item)}
                        disabled={loadingItem === item.id}
                      >
                        {loadingItem === item.id ? (
                          <span className="flex items-center justify-center">
                            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                            Processing...
                          </span>
                        ) : (
                          "Buy Now"
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </main>
      </div>

      {/* Login Modal */}
      {showLoginModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-8 rounded-lg shadow-lg max-w-md w-full mx-4">
            <h3 className="text-xl font-bold mb-4 text-center">
              Login Required
            </h3>
            <p className="text-gray-600 mb-6 text-center">
              Please log in to add items to cart, buy products, or like items.
            </p>
            <div className="flex gap-4 justify-center">
              <button
                onClick={() => navigate("/login")}
                className="bg-black text-white px-6 py-2 rounded hover:bg-gray-800"
              >
                Login
              </button>
              <button
                onClick={() => setShowLoginModal(false)}
                className="bg-gray-300 text-gray-700 px-6 py-2 rounded hover:bg-gray-400"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

export default Itemsproducts;
