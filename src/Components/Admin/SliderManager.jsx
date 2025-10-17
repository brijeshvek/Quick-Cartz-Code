import React, { useState, useEffect } from "react";
import {
  collection,
  addDoc,
  getDocs,
  deleteDoc,
  doc,
  updateDoc,
} from "firebase/firestore";
import { db } from "../../firebaseConfig";

function SliderManager() {
  const [sliders, setSliders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    image: "",
    buttonText: "",
    buttonLink: "",
    order: 0,
    active: true,
  });
  const [editingId, setEditingId] = useState(null);

  useEffect(() => {
    fetchSliders();
  }, []);

  const fetchSliders = async () => {
    try {
      setLoading(true);
      const sliderRef = collection(db, "slider");
      const sliderSnapshot = await getDocs(sliderRef);

      const sliderData = [];
      sliderSnapshot.forEach((doc) => {
        sliderData.push({
          id: doc.id,
          ...doc.data(),
        });
      });

      // Sort by order
      sliderData.sort((a, b) => (a.order || 0) - (b.order || 0));
      setSliders(sliderData);
    } catch (error) {
      console.error("Error fetching sliders:", error);
      setMessage("Error loading sliders");
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");

    if (!formData.title || !formData.image || !formData.buttonText) {
      setMessage("Please fill in all required fields");
      return;
    }

    try {
      if (editingId) {
        // Update existing slider
        await updateDoc(doc(db, "slider", editingId), {
          ...formData,
          updatedAt: new Date().toISOString(),
        });
        setMessage("Slider updated successfully!");
      } else {
        // Add new slider
        await addDoc(collection(db, "slider"), {
          ...formData,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        });
        setMessage("Slider added successfully!");
      }

      // Reset form
      setFormData({
        title: "",
        description: "",
        image: "",
        buttonText: "",
        buttonLink: "",
        order: 0,
        active: true,
      });
      setEditingId(null);
      fetchSliders();
    } catch (error) {
      console.error("Error saving slider:", error);
      setMessage("Error saving slider: " + error.message);
    }
  };

  const handleEdit = (slider) => {
    setFormData({
      title: slider.title || "",
      description: slider.description || "",
      image: slider.image || "",
      buttonText: slider.buttonText || "",
      buttonLink: slider.buttonLink || "",
      order: slider.order || 0,
      active: slider.active !== false,
    });
    setEditingId(slider.id);
  };

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this slider?")) {
      try {
        await deleteDoc(doc(db, "slider", id));
        setMessage("Slider deleted successfully!");
        fetchSliders();
      } catch (error) {
        console.error("Error deleting slider:", error);
        setMessage("Error deleting slider: " + error.message);
      }
    }
  };

  const handleCancel = () => {
    setFormData({
      title: "",
      description: "",
      image: "",
      buttonText: "",
      buttonLink: "",
      order: 0,
      active: true,
    });
    setEditingId(null);
  };

  if (loading) {
    return (
      <div className="p-6 bg-gray-100 min-h-screen">
        <div className="flex justify-center items-center h-64">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-black mx-auto"></div>
            <p className="mt-4 text-gray-600">Loading sliders...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 bg-gray-100 min-h-screen">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-800 mb-6">
          Slider Manager
        </h1>

        {message && (
          <div
            className={`mb-4 p-3 rounded ${
              message.includes("Error")
                ? "bg-red-100 text-red-700"
                : "bg-green-100 text-green-700"
            }`}
          >
            {message}
          </div>
        )}

        {/* Add/Edit Form */}
        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <h2 className="text-xl font-semibold mb-4">
            {editingId ? "Edit Slider" : "Add New Slider"}
          </h2>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Title *
                </label>
                <input
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleInputChange}
                  className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500"
                  placeholder="Slider Title"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Image URL *
                </label>
                <input
                  type="url"
                  name="image"
                  value={formData.image}
                  onChange={handleInputChange}
                  className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500"
                  placeholder="https://example.com/image.jpg"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Button Text *
                </label>
                <input
                  type="text"
                  name="buttonText"
                  value={formData.buttonText}
                  onChange={handleInputChange}
                  className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500"
                  placeholder="Shop Now"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Button Link
                </label>
                <input
                  type="text"
                  name="buttonLink"
                  value={formData.buttonLink}
                  onChange={handleInputChange}
                  className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500"
                  placeholder="/category/Electronic"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Order
                </label>
                <input
                  type="number"
                  name="order"
                  value={formData.order}
                  onChange={handleInputChange}
                  className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500"
                  placeholder="0"
                />
              </div>

              <div className="flex items-center">
                <input
                  type="checkbox"
                  name="active"
                  checked={formData.active}
                  onChange={handleInputChange}
                  className="mr-2"
                />
                <label className="text-sm font-medium text-gray-700">
                  Active
                </label>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Description
              </label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleInputChange}
                rows="3"
                className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500"
                placeholder="Slider description..."
              />
            </div>

            <div className="flex gap-2">
              <button
                type="submit"
                className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600"
              >
                {editingId ? "Update Slider" : "Add Slider"}
              </button>
              {editingId && (
                <button
                  type="button"
                  onClick={handleCancel}
                  className="bg-gray-500 text-white px-4 py-2 rounded hover:bg-gray-600"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
        </div>

        {/* Sliders List */}
        <div className="bg-white rounded-lg shadow">
          <h2 className="text-xl font-semibold p-6 border-b">
            Current Sliders
          </h2>

          {sliders.length === 0 ? (
            <div className="p-6 text-center text-gray-500">
              No sliders found. Add your first slider above.
            </div>
          ) : (
            <div className="divide-y">
              {sliders.map((slider) => (
                <div key={slider.id} className="p-6 flex items-center gap-4">
                  <img
                    src={slider.image}
                    alt={slider.title}
                    className="w-20 h-12 object-cover rounded"
                  />
                  <div className="flex-1">
                    <h3 className="font-semibold">{slider.title}</h3>
                    <p className="text-sm text-gray-600">
                      {slider.description}
                    </p>
                    <p className="text-xs text-gray-500">
                      Order: {slider.order || 0} | Status:{" "}
                      {slider.active ? "Active" : "Inactive"}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleEdit(slider)}
                      className="bg-blue-500 text-white px-3 py-1 rounded text-sm hover:bg-blue-600"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(slider.id)}
                      className="bg-red-500 text-white px-3 py-1 rounded text-sm hover:bg-red-600"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default SliderManager;
