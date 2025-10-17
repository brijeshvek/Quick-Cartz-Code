import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { collection, getDocs } from "firebase/firestore";
import { db } from "../../firebaseConfig";

function Silder() {
  const navigate = useNavigate();
  const [silder, setSilder] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentIndex, setCurrentIndex] = useState(0);

  // Fetch slider data from Firebase
  useEffect(() => {
    const fetchSliderData = async () => {
      try {
        setLoading(true);
        setError(null);

        const sliderRef = collection(db, "slider");
        const sliderSnapshot = await getDocs(sliderRef);

        const sliderData = [];
        sliderSnapshot.forEach((doc) => {
          sliderData.push({
            id: doc.id,
            ...doc.data(),
          });
        });

        // Sort by order if order field exists
        sliderData.sort((a, b) => (a.order || 0) - (b.order || 0));

        setSilder(sliderData);
        console.log("Slider data loaded:", sliderData);
      } catch (error) {
        console.error("Error fetching slider data:", error);
        setError("Failed to load slider data");

        // Fallback to default data if Firebase fails
        setSilder([
          {
            image:
              "https://www.shutterstock.com/image-vector/1111-single-day-flash-sale-600nw-2062348958.jpg",
            title: "Flash Sale - 11.11",
            description:
              "Get up to 70% off on selected items. Limited time offer!",
            buttonText: "Shop Now",
            buttonLink: "/category/Electronic",
          },
          {
            image:
              "https://www.hindustantimes.com/ht-img/img/2024/09/30/1600x900/laptop_banner_1727526913642_1727688210096.jpg",
            title: "Premium Laptops",
            ndescriptio:
              "Latest laptops with amazing performance and great deals",
            buttonText: "Explore Laptops",
            buttonLink: "/category/Electronic",
          },
          {
            image:
              "https://img.freepik.com/free-vector/grocery-store-sale-banner-template_23-2151089846.jpg",
            title: "Grocery Essentials",
            description:
              "Fresh groceries delivered to your doorstep with amazing discounts",
            buttonText: "Buy Groceries",
            buttonLink: "/category/Grocery",
          },
        ]);
      } finally {
        setLoading(false);
      }
    };

    fetchSliderData();
  }, []);

  // Auto-slide every 3 seconds
  useEffect(() => {
    if (silder.length === 0) return;

    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % silder.length);
    }, 3000);
    return () => clearInterval(interval);
  }, [silder.length]);

  const prevSlide = () => {
    if (silder.length === 0) return;
    setCurrentIndex((prev) => (prev === 0 ? silder.length - 1 : prev - 1));
  };

  const nextSlide = () => {
    if (silder.length === 0) return;
    setCurrentIndex((prev) => (prev + 1) % silder.length);
  };

  if (loading) {
    return (
      <div className="w-full max-w-screen-xl mx-auto relative overflow-hidden rounded shadow-md aspect-[3.2] my-2 bg-gray-200 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-black mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading slider...</p>
        </div>
      </div>
    );
  }

  if (error || silder.length === 0) {
    return (
      <div className="w-full max-w-screen-xl mx-auto relative overflow-hidden rounded shadow-md aspect-[3.2] my-2 bg-gray-200 flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600">No slider content available</p>
        </div>
      </div>
    );
  }

  return (
    <div className=" max-w-screen-xl mx-auto relative overflow-hidden rounded shadow-md aspect-[2.5] my-2">
      {/* Slides */}
      <div
        className="flex transition-transform duration-700 ease-in-out "
        style={{ transform: `translateX(-${currentIndex * 100}%)` }}
      >
        {silder.map((slide, index) => (
          <div
            key={slide.id || index}
            className="w-full flex-shrink-0 relative"
          >
            {/* Main Background Image */}
            <img
              src={slide.image}
              alt={`Slide ${index + 1}`}
              className="w-full object-cover"
            />

            {/* Content Overlay */}
            <div className="absolute inset-0 flex items-center justify-center p-10  ">
              <div className="text-center text-black max-w-2xl  backdrop-blur-md px-20 py-6 rounded-5">
                <h1 className="text-4xl md:text-6xl font-bold mb-6 drop-shadow-lg">
                  {slide.title}
                </h1>
                <p className="text-xl md:text-2xl mb-8 opacity-90 drop-shadow-md">
                  {/* {slide.description} */}
                </p>
                <button
                  onClick={() => navigate(slide.buttonLink)}
                  className="bg-sky-500 text-black px-3 py-2 rounded-4 text-lg font-semibold hover:bg-sky-600 transition-all duration-300 transform hover:scale-105 shadow-lg"
                >
                  Shop Now
                  {/* {slide.buttonText} */}
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Indicators */}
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

      {/* Navigation Arrows */}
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
  );
}

export default Silder;
