
import React, { useState, useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import { useNavigate, useParams } from "react-router-dom";

import {
  updateProduct,
  fetchProduct,
  clearCurrentProduct,
} from "../features/products/productSlice";

import { fetchCategories } from "../features/category/categorySlice";

import logo from "../assets/images/logo.jpg";

const API_BASE = "https://api2.buywaterh2o.com";

const EditProductForm = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { id } = useParams();

  // Redux state
  const {
    currentProduct,
    status,
    error,
  } = useSelector((state) => state.products);

  const {
    categories,
    status: categoryStatus,
    error: categoryError,
  } = useSelector((state) => state.categories);

  // Local state
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    price: "",
    categoryId: "",
    image: null,
  });

  const [submitting, setSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [submitError, setSubmitError] = useState("");

  // ==========================================
  // FETCH PRODUCT
  // ==========================================

  useEffect(() => {
    if (id) {
      dispatch(clearCurrentProduct());
      dispatch(fetchProduct(id));
    }

    return () => {
      dispatch(clearCurrentProduct());
    };
  }, [dispatch, id]);

  // ==========================================
  // FETCH CATEGORIES
  // ==========================================

  useEffect(() => {
    dispatch(fetchCategories());
  }, [dispatch]);

  // ==========================================
  // POPULATE FORM WITH EXISTING PRODUCT
  // ==========================================

  useEffect(() => {
    if (
      currentProduct &&
      String(currentProduct.id) === String(id)
    ) {
      setFormData({
        title: currentProduct.title || "",
        description: currentProduct.description || "",
        price: currentProduct.price ?? "",
        categoryId: String(
          currentProduct.categoryId ?? ""
        ),
        image: null,
      });
    }
  }, [currentProduct, id]);

  // ==========================================
  // HANDLE INPUT CHANGES
  // ==========================================

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // ==========================================
  // HANDLE IMAGE CHANGE
  // ==========================================

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setSubmitError("Please select a valid image.");
      e.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setSubmitError("Image must not exceed 5MB.");
      e.target.value = "";
      return;
    }

    setSubmitError("");

    setFormData((prev) => ({
      ...prev,
      image: file,
    }));
  };

  // ==========================================
  // SUBMIT UPDATED PRODUCT
  // ==========================================

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!id) {
      setSubmitError("Product ID is missing.");
      return;
    }

    const token = localStorage.getItem("token");

    if (!token) {
      setSubmitError(
        "Your session has expired. Please log in again."
      );
      return;
    }

    if (!formData.title.trim()) {
      setSubmitError("Product title is required.");
      return;
    }

    if (!formData.description.trim()) {
      setSubmitError("Product description is required.");
      return;
    }

    if (
      formData.price === "" ||
      Number(formData.price) < 0
    ) {
      setSubmitError("Please enter a valid product price.");
      return;
    }

    if (!formData.categoryId) {
      setSubmitError("Please select a product category.");
      return;
    }

    setSubmitting(true);
    setSubmitError("");
    setSuccessMessage("");

    try {
      const productData = new FormData();

      productData.append(
        "title",
        formData.title.trim()
      );

      productData.append(
        "description",
        formData.description.trim()
      );

      productData.append(
        "price",
        String(formData.price)
      );

      productData.append(
        "categoryId",
        String(formData.categoryId)
      );

      // Attach image only when a new one is selected
      if (formData.image) {
        productData.append("image", formData.image);
      }

      // Debug submitted fields
      console.log(
        "Submitted fields:",
        [...productData.entries()].map(([key, value]) => [
          key,
          value instanceof File ? value.name : value,
        ])
      );

      // UPDATE PRODUCT USING PUT
      const result = await dispatch(
        updateProduct({
          id,
          updatedFields: productData,
        })
      ).unwrap();

      setSuccessMessage(
        result.message || "Product updated successfully!"
      );

      setTimeout(() => {
        navigate("/sidebar/manage-product");
      }, 1500);

    } catch (err) {
      console.error("Product update failed:", err);

      setSubmitError(
        err?.message ||
        err?.error ||
        (typeof err === "string" ? err : null) ||
        "Failed to update product."
      );

    } finally {
      setSubmitting(false);
    }
  };

  // ==========================================
  // LOADING STATE
  // ==========================================

  if (
    status === "loading" &&
    (!currentProduct ||
      String(currentProduct.id) !== String(id))
  ) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-gray-600 text-lg">
          Loading product details...
        </p>
      </div>
    );
  }

  // ==========================================
  // PRODUCT NOT FOUND
  // ==========================================

  if (
    status === "failed" &&
    (!currentProduct ||
      String(currentProduct.id) !== String(id))
  ) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center">
        <p className="text-red-600 mb-4">
          {error?.message ||
            error ||
            "Unable to load product."}
        </p>

        <button
          onClick={() => navigate("/sidebar/manage-product")}
          className="bg-blue-700 text-white px-6 py-2 rounded-lg"
        >
          Back to Products
        </button>
      </div>
    );
  }

  // Prevent rendering empty form before product loads
  if (
    !currentProduct ||
    String(currentProduct.id) !== String(id)
  ) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        Loading product...
      </div>
    );
  }

  // ==========================================
  // IMAGE PREVIEW
  // ==========================================

  const imagePreview = formData.image
    ? URL.createObjectURL(formData.image)
    : currentProduct.image
      ? `${API_BASE}/${currentProduct.image}`
      : null;

  // ==========================================
  // RENDER FORM
  // ==========================================

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8">

      <div className="mx-auto w-full max-w-lg">

        <div className="bg-white py-8 px-5 shadow-lg rounded-xl sm:px-10">

          {/* HEADER */}

          <div className="text-center mb-8">

            <img
              src={logo}
              alt="Company Logo"
              className="my-5 mx-auto max-w-[180px]"
            />

            <h2 className="text-xl font-bold text-gray-800">
              Edit Product
            </h2>

            <p className="mt-2 text-sm text-gray-600">
              Update your product details below.
            </p>

          </div>

          {/* SUCCESS MESSAGE */}

          {successMessage && (
            <div className="bg-green-100 border border-green-300 text-green-700 px-4 py-3 rounded-lg mb-5">
              {successMessage}
            </div>
          )}

          {/* ERROR MESSAGE */}

          {submitError && (
            <div className="bg-red-100 border border-red-300 text-red-700 px-4 py-3 rounded-lg mb-5">
              {submitError}
            </div>
          )}

          {/* FORM */}

          <form
            onSubmit={handleSubmit}
            encType="multipart/form-data"
            className="space-y-6"
          >

            {/* TITLE */}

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
                value={formData.title}
                onChange={handleChange}
                required
                maxLength={150}
                className="mt-1 block w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
            </div>

            {/* PRICE */}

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
                value={formData.price}
                onChange={handleChange}
                min="0"
                step="any"
                required
                className="mt-1 block w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
            </div>

            {/* IMAGE */}

            <div>
              <label
                htmlFor="image"
                className="block text-sm font-medium text-gray-700 mb-2"
              >
                Product Image
              </label>

              {imagePreview && (
                <div className="mb-4">
                  <img
                    src={imagePreview}
                    alt="Product preview"
                    className="w-40 h-40 object-cover rounded-lg border border-gray-200"
                  />

                  <p className="text-xs text-gray-500 mt-2">
                    {formData.image
                      ? "New image selected"
                      : "Current product image"}
                  </p>
                </div>
              )}

              <input
                type="file"
                id="image"
                name="image"
                accept="image/*"
                onChange={handleImageChange}
                className="block w-full border border-gray-300 rounded-lg py-3 px-3 text-sm"
              />

              <p className="text-xs text-gray-500 mt-2">
                Leave empty to keep the existing image.
                Maximum size: 5MB.
              </p>
            </div>

            {/* CATEGORY */}

            <div>
              <label
                htmlFor="categoryId"
                className="block text-sm font-medium text-gray-700"
              >
                Product Category
              </label>

              <select
                id="categoryId"
                name="categoryId"
                value={formData.categoryId}
                onChange={handleChange}
                required
                disabled={categoryStatus === "loading"}
                className="mt-1 block w-full border border-gray-300 rounded-lg px-4 py-3 bg-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
              >
                <option value="">
                  {categoryStatus === "loading"
                    ? "Loading categories..."
                    : "-- Select Category --"}
                </option>

                {categories?.map((cat) => (
                  <option
                    key={cat.id}
                    value={String(cat.id)}
                  >
                    {cat.name}
                  </option>
                ))}
              </select>

              {categoryError && (
                <p className="text-red-500 text-sm mt-2">
                  Unable to load categories.
                </p>
              )}
            </div>

            {/* DESCRIPTION */}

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
                rows="5"
                value={formData.description}
                onChange={handleChange}
                required
                className="mt-1 block w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
            </div>

            {/* UPDATE BUTTON */}

            <button
              type="submit"
              disabled={
                submitting ||
                categoryStatus === "loading"
              }
              className="w-full flex justify-center py-3 px-4 rounded-lg text-white font-semibold bg-blue-700 hover:bg-blue-800 disabled:bg-gray-400 disabled:cursor-not-allowed transition"
            >
              {submitting
                ? "Updating Product..."
                : "Update Product"}
            </button>

            {/* CANCEL BUTTON */}

            <button
              type="button"
              onClick={() => navigate("/sidebar/manage-product")}
              disabled={submitting}
              className="w-full py-3 px-4 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-100 transition"
            >
              Cancel
            </button>

          </form>

        </div>
      </div>
    </div>
  );
};

export default EditProductForm;
