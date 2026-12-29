
import React, { useState, useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import { addProduct } from "../features/productSlice";
import { fetchCategories } from "../features/category/categorySlice";
import logo from "../assets/images/logo.jpg";
import { IoCloudUploadOutline } from "react-icons/io5";

const ProductForm = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  // Logged-in user
  const user = useSelector((state) => state.auth.user);

  // Categories
  const {
    categories = [],
    status,
    error,
  } = useSelector((state) => state.categories);

  // Admin check
  const isAdmin =
    user?.roles?.some((role) =>
      typeof role === "string"
        ? role.toLowerCase() === "admin"
        : role?.name?.toLowerCase() === "admin"
    ) || user?.role?.toLowerCase() === "admin";

  // Form states
  const [data, setData] = useState({
    title: "",
    price: "",
    categoryId: "",
    description: "",
  });

  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Fetch categories
  useEffect(() => {
    if (status === "idle") {
      dispatch(fetchCategories());
    }
  }, [status, dispatch]);

  // Image preview
  useEffect(() => {
    if (!image) {
      setPreview("");
      return;
    }

    const imageUrl = URL.createObjectURL(image);
    setPreview(imageUrl);

    return () => URL.revokeObjectURL(imageUrl);
  }, [image]);

  // Handle form inputs
  const handleChange = (e) => {
    const { name, value } = e.target;

    setData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Handle image upload
  const handleImageChange = (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      alert("Please select a valid image.");
      e.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      alert("Image size must not exceed 5MB.");
      e.target.value = "";
      return;
    }

    setImage(file);
  };

  // Submit product
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!isAdmin) {
      alert("Only administrators can create products.");
      return;
    }

    if (submitting) return;

    // Validate title
    if (!data.title.trim()) {
      alert("Please enter a product title.");
      return;
    }

    // Validate price
    if (
      data.price === "" ||
      !Number.isFinite(Number(data.price)) ||
      Number(data.price) < 0
    ) {
      alert("Please enter a valid product price.");
      return;
    }

    // Validate category
    if (!data.categoryId) {
      alert("Please select a product category.");
      return;
    }

    const selectedCategory = categories.find(
      (cat) => String(cat.id) === String(data.categoryId)
    );

    if (!selectedCategory) {
      alert("Invalid category selected. Please select again.");
      return;
    }

    // Validate image
    if (!image) {
      alert("Please upload a product image.");
      return;
    }

    // Create FormData
    const formData = new FormData();

    formData.append("title", data.title.trim());
    formData.append("price", Number(data.price));
    formData.append("description", data.description.trim());
    formData.append("categoryId", Number(data.categoryId));
    formData.append("image", image);

    // Debug: Check submitted fields
    console.log("Submitting product:");

    for (const [key, value] of formData.entries()) {
      console.log(
        key,
        value instanceof File ? value.name : value
      );
    }

    try {
      setSubmitting(true);

      const result = await dispatch(
        addProduct(formData)
      ).unwrap();

      console.log("Product created:", result);

      alert("Product created successfully!");

      // Reset form
      setData({
        title: "",
        price: "",
        categoryId: "",
        description: "",
      });

      setImage(null);

      // Navigate to products
      navigate("/product");

    } catch (err) {
      console.error("Product creation failed:", err);

      alert(
        err?.message ||
        err?.data?.message ||
        err?.error ||
        (typeof err === "string" ? err : null) ||
        "Failed to create product. Please try again."
      );

    } finally {
      setSubmitting(false);
    }
  };

  // Loading categories
  if (status === "loading") {
    return (
      <div className="text-center py-10">
        Loading categories...
      </div>
    );
  }

  // Category loading error
  if (status === "failed") {
    return (
      <div className="text-center py-10 text-red-600">
        Error loading categories: {String(error)}
        <button
          onClick={() => dispatch(fetchCategories())}
          className="block mx-auto mt-4 bg-blue-700 text-white px-5 py-2 rounded-lg"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white flex flex-col justify-center py-12 sm:px-6 lg:px-8">

      <div className="sm:mx-auto sm:w-full sm:max-w-md">

        <div className="bg-white py-8 px-4 shadow-lg sm:rounded-lg sm:px-10">

          {/* Header */}
          <div className="text-center mb-8">

            <img
              src={logo}
              alt="Logo"
              className="my-5 mx-auto max-h-24 object-contain"
            />

            <h2 className="text-xl font-bold text-gray-800">
              Add New Product
            </h2>

            <p className="mt-2 text-sm text-gray-600">
              Please upload your product details below.
            </p>

          </div>

          {/* Admin check */}
          {!isAdmin ? (

            <p className="text-center text-red-600 font-medium">
              You must be an administrator to create products.
            </p>

          ) : (

            <form
              className="space-y-6"
              encType="multipart/form-data"
              onSubmit={handleSubmit}
            >

              {/* Product Title */}
              <div>

                <label
                  htmlFor="title"
                  className="block text-sm font-medium text-gray-700"
                >
                  Product Title
                </label>

                <input
                  type="text"
                  id="title"
                  name="title"
                  value={data.title}
                  onChange={handleChange}
                  placeholder="Enter product title"
                  required
                  className="mt-1 block w-full px-3 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                />

              </div>

              {/* Product Price */}
              <div>

                <label
                  htmlFor="price"
                  className="block text-sm font-medium text-gray-700"
                >
                  Product Price
                </label>

                <input
                  type="number"
                  id="price"
                  name="price"
                  value={data.price}
                  onChange={handleChange}
                  placeholder="Enter product price"
                  min="0"
                  step="0.01"
                  required
                  className="mt-1 block w-full px-3 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                />

              </div>

              {/* Product Image */}
              <div>

                <label
                  className="block text-sm font-medium text-gray-700 mb-2"
                  htmlFor="image"
                >
                  Product Image
                </label>

                <label
                  htmlFor="image"
                  className="block cursor-pointer"
                >

                  {preview ? (

                    <img
                      src={preview}
                      alt="Product preview"
                      className="w-full max-h-72 object-contain rounded-lg border border-gray-200 p-2"
                    />

                  ) : (

                    <div className="flex flex-col items-center justify-center border-2 border-dashed border-gray-300 rounded-lg p-8 hover:border-blue-500">

                      <IoCloudUploadOutline className="text-5xl text-gray-500" />

                      <span className="text-sm text-gray-500 mt-2">
                        Click to upload product image
                      </span>

                      <span className="text-xs text-gray-400 mt-1">
                        Maximum image size: 5MB
                      </span>

                    </div>

                  )}

                </label>

                <input
                  id="image"
                  name="image"
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  className="sr-only"
                />

                {image && (
                  <p className="text-sm text-green-600 mt-2">
                    Selected: {image.name}
                  </p>
                )}

              </div>

              {/* Product Category */}
              <div>

                <label
                  htmlFor="categoryId"
                  className="block text-sm font-medium text-gray-700 mb-2"
                >
                  Product Category
                </label>

                <select
                  id="categoryId"
                  name="categoryId"
                  value={data.categoryId}
                  onChange={handleChange}
                  required
                  className="w-full border border-gray-300 py-3 px-4 text-gray-700 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                >

                  <option value="">
                    -- Select Category --
                  </option>

                  {categories.map((cat) => (
                    <option
                      key={cat.id}
                      value={cat.id}
                    >
                      {cat.name}
                    </option>
                  ))}

                </select>

              </div>

              {/* Product Description */}
              <div>

                <label
                  htmlFor="description"
                  className="block text-sm font-medium text-gray-700"
                >
                  Product Description
                </label>

                <textarea
                  id="description"
                  name="description"
                  value={data.description}
                  onChange={handleChange}
                  placeholder="Enter product description"
                  rows="4"
                  required
                  className="mt-1 block w-full px-3 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                />

              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={submitting}
                className="w-full flex justify-center py-3 px-4 rounded-lg shadow-sm text-white bg-blue-700 hover:bg-blue-800 disabled:bg-gray-400 disabled:cursor-not-allowed transition"
              >

                {submitting
                  ? "Creating Product..."
                  : "Create Product"}

              </button>

            </form>

          )}

        </div>

      </div>

    </div>
  );
};

export default ProductForm;
