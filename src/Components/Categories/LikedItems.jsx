// LikedItems.jsx
import React from "react";

const LikedItems = ({ likedItems }) => {
  return (
    <div className="p-4">
      <h2 className="text-xl font-bold mb-4">Wishlist</h2>
      {likedItems && likedItems.length > 0 ? (
        <div className="grid grid-cols-2 gap-4">
          {likedItems.map((item, index) => (
            <div key={index} className="border p-2 rounded shadow">
              <img
                src={item.img_url}
                alt={item.name}
                className="w-full h-32 object-cover"
              />
              <h3 className="text-lg font-semibold mt-2">{item.name}</h3>
              <p className="text-sm text-gray-600">{item.brand}</p>
              <p className="text-sm font-bold">₹{item.price}</p>
            </div>
          ))}
        </div>
      ) : (
        <p>No liked items found.</p>
      )}
    </div>
  );
};

export default LikedItems;
