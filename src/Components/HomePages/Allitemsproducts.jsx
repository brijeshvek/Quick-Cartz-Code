import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { db } from "../../firebaseConfig";
import { collection, getDocs } from "firebase/firestore";

function Allitemsproducts() {
  // const [currentIndex, setCurrentIndex] = useState(0);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  // const silder = [
  //   "https://www.shutterstock.com/image-vector/1111-single-day-flash-sale-600nw-2062348958.jpg",
  //   "https://www.hindustantimes.com/ht-img/img/2024/09/30/1600x900/laptop_banner_1727526913642_1727688210096.jpg",
  //   "https://img.freepik.com/free-vector/grocery-store-sale-banner-template_23-2151089846.jpg",
  // ];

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

        // Map products grouped by category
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
          products: categoriesMap[category].slice(0, 4), // Show only first 4 products per category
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

  // const prevSlide = () => {
  //   setCurrentIndex((prev) => (prev === 0 ? silder.length - 1 : prev - 1));
  // };

  // const nextSlide = () => {
  //   setCurrentIndex((prev) => (prev + 1) % silder.length);
  // };

  const handleProductClick = (item) => {
    navigate(`/product/${item.id}`, { state: { product: item } });
  };

  const handleCategoryClick = (categoryName) => {
    navigate(`/category/${encodeURIComponent(categoryName)}`);
  };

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
    <section className="p-4 bg-gray-100">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 ">
        {categories.map((categoryData, categoryIndex) => (
          <div
            key={categoryIndex}
            className="bg-gray-300 rounded-lg shadow-md p-3"
          >
            <div className="mb-4">
              <h4 className="text-lg font-semibold text-gray-800 mb-2">
                {categoryData.category} | Up to 55% off
              </h4>
            </div>
            <div className="grid grid-cols-2 gap-3 mb-4  ">
              {categoryData.products.map((product, productIndex) => (
                <div
                  key={productIndex}
                  className="cursor-pointer hover:shadow-lg transition-shadow duration-200 bg-white rounded-lg p-2 transition delay-100 duration-300 ease-in-out hover:-translate-y-1 hover:scale-105"
                  onClick={() => handleProductClick(product)}
                >
                  <img
                    src={product.img_url}
                    alt={product.title || product.brand || "Product"}
                    className="w-full h-32 object-cover rounded-lg"
                    onError={(e) => {
                      e.target.src =
                        "https://via.placeholder.com/150x150?text=Product";
                    }}
                  />
                  <div className="">
                    <p className="text-sm font-medium text-gray-800 truncate">
                      {product.brand || product.title}
                    </p>
                  </div>
                </div>
              ))}
            </div>
            <div className="text-center">
              <button
                onClick={() => handleCategoryClick(categoryData.category)}
                className="text-blue-600 hover:text-blue-800 font-medium text-sm"
                style={{ textDecoration: "none" }}
              >
                See more
              </button>
            </div>
          </div>
        ))}

        {/* Banner Slider */}
        {/* <div className="col-span-1 md:col-span-2 lg:col-span-3">
          <div className="w-full max-w-screen-xl mx-auto relative overflow-hidden rounded-lg shadow-md aspect-[3.2] my-4">
            Slides
            <div
              className="flex transition-transform duration-700 ease-in-out"
              style={{ transform: `translateX(-${currentIndex * 100}%)` }}
            >
              {silder.map((img, index) => (
                <img
                  key={index}
                  src={img}
                  alt={`Slide ${index + 1}`}
                  className="w-full flex-shrink-0 object-cover"
                />
              ))}
            </div>

            Indicators
            <div className="absolute bottom-3 left-1/2 transform -translate-x-1/2 flex gap-2">
              {silder.map((_, index) => (
                <button
                  key={index}
                  onClick={() => setCurrentIndex(index)}
                  className={`w-3 h-3 rounded-full ${
                    currentIndex === index ? "bg-white" : "bg-gray-400"
                  }`}
                ></button>
              ))}
            </div>

            Navigation Arrows
            <button
              onClick={prevSlide}
              className="absolute top-1/2 left-2 transform -translate-y-1/2 bg-black bg-opacity-50 text-white p-2 rounded-full hover:bg-opacity-75"
            >
              &#10229;
            </button>
            <button
              onClick={nextSlide}
              className="absolute top-1/2 right-2 transform -translate-y-1/2 bg-black bg-opacity-50 text-white p-2 rounded-full hover:bg-opacity-75"
            >
              &#10230;
            </button>
          </div>
        </div> */}
      </div>
    </section>
  );
}

export default Allitemsproducts;
