
import React, { useState, useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import { addProduct } from "../features/productSlice";
import logo from "../assets/images/logo.jpg";
import { IoCloudUploadOutline } from "react-icons/io5";
import { fetchCategories } from "../features/category/categorySlice";

const ProductForm = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  // Logged-in user
  const user = useSelector((state) => state.auth.user);

  // Categories
  const { categories, status, error } = useSelector(
    (state) => state.categories
  );

  // Check admin role (supports string and object roles)
  const isAdmin =
    user?.roles?.some((role) =>
      typeof role === "string"
        ? role === "admin"
        : role?.name === "admin"
    ) || user?.role === "admin";

  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const [data, setData] = useState({
    title: "",
    price: "",
    categoryId: "",
    description: "",
  });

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

  // Handle input changes
  const handleChange = (e) => {
    const { name, value } = e.target;

    setData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Handle image selection
  const handleImageChange = (e) => {
    const file = e.target.files?.[0];

    if (file) {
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
    }
  };

  // Submit product
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!isAdmin) {
      alert("Only administrators can create products.");
      return;
    }

    if (!image) {
      alert("Please select a product image.");
      return;
    }

    if (!data.categoryId) {
      alert("Please select a category.");
      return;
    }

    if (submitting) return;

    const selectedCategory = categories?.find(
      (cat) => String(cat.id) === String(data.categoryId)
    );

    const formData = new FormData();

    formData.append("title", data.title);
    formData.append("description", data.description);
    formData.append("price", data.price);
    formData.append("categoryId", data.categoryId);
    formData.append("image", image);
    formData.append("cat", selectedCategory?.name || "");

    try {
      setSubmitting(true);

      await dispatch(addProduct(formData)).unwrap();

      alert("Product created successfully!");

      setData({
        title: "",
        price: "",
        categoryId: "",
        description: "",
      });

      setImage(null);

      navigate("/product");
    } catch (err) {
      console.error("Product creation failed:", err);

      alert(
        err?.message ||
        err?.data?.message ||
        (typeof err === "string" ? err : null) ||
        "Failed to create product."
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

  // Category error
  if (status === "failed") {
    return (
      <div className="text-center py-10 text-red-600">
        Error: {error}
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
              className="my-5 mx-auto"
            />

            <p className="mt-2 text-sm sm:text-base text-gray-600">
              Please Upload Products Here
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
                  className="block text-sm font-medium text-gray-700"
                  htmlFor="title"
                >
                  Product Title
                </label>

                <input
                  type="text"
                  id="title"
                  name="title"
                  value={data.title}
                  onChange={handleChange}
                  required
                  className="mt-1 block w-full px-3 py-2 sm:px-4 sm:py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>

              {/* Product Price */}
              <div>
                <label
                  className="block text-sm font-medium text-gray-700"
                  htmlFor="price"
                >
                  Product Price
                </label>

                <input
                  type="number"
                  name="price"
                  id="price"
                  value={data.price}
                  onChange={handleChange}
                  min="0"
                  required
                  className="mt-1 block w-full px-3 py-2 sm:px-4 sm:py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>

              {/* Product Image */}
              <div>
                <p className="mb-2">
                  Upload Product Image
                </p>

                <label
                  className="block text-gray-700 text-sm font-bold mb-2 cursor-pointer"
                  htmlFor="image"
                >
                  {preview ? (
                    <img
                      src={preview}
                      alt="Product preview"
                      className="w-full max-h-72 object-contain rounded-lg"
                    />
                  ) : (
                    <div className="flex flex-col items-center justify-center border-2 border-dashed border-gray-300 rounded-lg p-6 hover:border-blue-500">
                      <IoCloudUploadOutline className="size-[50px]" />
                      <span className="text-sm text-gray-500 mt-2">
                        Click to upload product image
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

              {/* Category */}
              <div>
                <label
                  className="block text-sm font-medium text-gray-700 mb-2"
                  htmlFor="categoryId"
                >
                  Category
                </label>

                <select
                  id="categoryId"
                  name="categoryId"
                  value={data.categoryId}
                  onChange={handleChange}
                  required
                  className="w-full border border-gray-400 py-2 px-4 text-gray-700 rounded-lg focus:outline-none focus:border-purple-500"
                >
                  <option value="">
                    -- Select Category --
                  </option>

                  {categories?.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Description */}
              <div>
                <label
                  className="block text-sm font-medium text-gray-700"
                  htmlFor="description"
                >
                  Product Description
                </label>

                <textarea
                  name="description"
                  id="description"
                  value={data.description}
                  onChange={handleChange}
                  required
                  rows="4"
                  className="mt-1 block w-full px-3 py-2 sm:px-4 sm:py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>

              {/* Create Product */}
              <button
                type="submit"
                disabled={submitting}
                className="w-full flex justify-center py-3 px-4 border border-transparent rounded-lg shadow-sm text-white bg-blue-700 hover:bg-blue-800 disabled:bg-gray-400 disabled:cursor-not-allowed"
              >
                {submitting ? "Creating Product..." : "Create Product"}
              </button>

            </form>
          )}

        </div>
      </div>
    </div>
  );
};

export default ProductForm;
