// AddDataButton.jsx
import React from "react";
import { writeBatch, doc, collection } from "firebase/firestore";
import { db } from "../../firebaseConfig";
import productData from "../../../public/Productlist.json";

const AddDataButton = () => {
  const addProductsAndSliders = async () => {
    const batch = writeBatch(db);

    // Add all categories with their complete product data
    productData.categories.forEach((category) => {
      const categoryDocRef = doc(collection(db, "categories"));
      batch.set(categoryDocRef, {
        category: category.category,
        products: category.products.map((product) => ({
          id: product.id,
          title: product.title,
          brand: product.brand,
          price: product.price,
          coupon: product.coupon || null,
          rating: product.rating || 0,
          description: product.description,
          images: product.images || [],
          img_url:
            product.images && product.images.length > 0
              ? product.images[0]
              : product.img_url || "",
        })),
      });
    });

    // Add sliders
    const sliders = [
      { title: "Big Sale", image: "https://example.com/banner1.jpg" },
      { title: "New Arrivals", image: "https://example.com/banner2.jpg" },
      { title: "Discounts", image: "https://example.com/banner3.jpg" },
    ];

    sliders.forEach((slider) => {
      const newDocRef = doc(collection(db, "slider"));
      batch.set(newDocRef, slider);
    });

    try {
      await batch.commit();
      const totalProducts = productData.categories.reduce(
        (total, cat) => total + cat.products.length,
        0
      );
      alert(
        `✅ Successfully added ${productData.categories.length} categories with ${totalProducts} products and ${sliders.length} sliders to Firebase!`
      );
    } catch (err) {
      console.error("❌ Error:", err);
      alert("Error: " + err.message);
    }
  };

  return (
    <button
      onClick={addProductsAndSliders}
      style={{
        padding: "10px 20px",
        background: "green",
        color: "white",
        border: "none",
        borderRadius: "5px",
        cursor: "pointer",
        fontSize: "16px",
        fontWeight: "bold",
      }}
    >
      Add All Categories & Products to Firebase
    </button>
  );
};

export default AddDataButton;
