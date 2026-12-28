
import React, { useState, useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import { useNavigate, useParams } from "react-router-dom";

import {
  updateCategory,
  fetchCategory,
} from "../features/category/categorySlice";

import logo from "../assets/images/logo.jpg";

const EditCategoryForm = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { id } = useParams();

  // ==========================================
  // REDUX STATE
  // ==========================================

  const {
    currentCategory,
    status,
    error,
  } = useSelector((state) => state.categories);

  // ==========================================
  // LOCAL STATE
  // ==========================================

  const [formData, setFormData] = useState({
    name: "",
  });

  const [submitting, setSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [submitError, setSubmitError] = useState("");

  // ==========================================
  // FETCH CATEGORY BY ID
  // ==========================================

  useEffect(() => {
    if (id) {
      dispatch(fetchCategory(id));
    }
  }, [dispatch, id]);

  // ==========================================
  // POPULATE FORM WITH EXISTING CATEGORY
  // ==========================================

  useEffect(() => {
    if (
      currentCategory &&
      String(currentCategory.id) === String(id)
    ) {
      setFormData({
        name: currentCategory.name || "",
      });
    }
  }, [currentCategory, id]);

  // ==========================================
  // HANDLE INPUT CHANGE
  // ==========================================

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    setSubmitError("");
  };

  // ==========================================
  // SUBMIT UPDATED CATEGORY
  // ==========================================

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!id) {
      setSubmitError("Category ID is missing.");
      return;
    }

    const categoryName = formData.name.trim();

    if (!categoryName) {
      setSubmitError("Category name is required.");
      return;
    }

    setSubmitting(true);
    setSubmitError("");
    setSuccessMessage("");

    try {
      const result = await dispatch(
        updateCategory({
          id,
          name: categoryName,
        })
      ).unwrap();

      setSuccessMessage(
        result.message || "Category updated successfully!"
      );

      // Redirect after successful update
      setTimeout(() => {
        navigate("/sidebar/manage-category");
      }, 1200);

    } catch (err) {
      console.error("Category update failed:", err);

      setSubmitError(
        typeof err === "string"
          ? err
          : err?.message || "Failed to update category."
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
    (
      !currentCategory ||
      String(currentCategory.id) !== String(id)
    )
  ) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-gray-600 text-lg">
          Loading category details...
        </p>
      </div>
    );
  }

  // ==========================================
  // CATEGORY NOT FOUND
  // ==========================================

  if (
    status === "failed" &&
    (
      !currentCategory ||
      String(currentCategory.id) !== String(id)
    )
  ) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center">

        <p className="text-red-600 mb-4">
          {typeof error === "string"
            ? error
            : error?.message || "Unable to load category."}
        </p>

        <button
          type="button"
          onClick={() => navigate("/admin/categories")}
          className="bg-blue-700 text-white px-6 py-2 rounded-lg hover:bg-blue-800"
        >
          Back to Categories
        </button>

      </div>
    );
  }

  // ==========================================
  // WAIT FOR CATEGORY DATA
  // ==========================================

  if (
    !currentCategory ||
    String(currentCategory.id) !== String(id)
  ) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-gray-600 text-lg">
          Loading category...
        </p>
      </div>
    );
  }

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
              Edit Category
            </h2>

            <p className="mt-2 text-sm text-gray-600">
              Update your category details below.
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
            className="space-y-6"
          >

            {/* CATEGORY NAME */}

            <div>

              <label
                htmlFor="name"
                className="block text-sm font-medium text-gray-700"
              >
                Category Name
              </label>

              <input
                type="text"
                id="name"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="Enter category name"
                required
                maxLength={100}
                className="mt-1 block w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />

              <p className="text-xs text-gray-500 mt-2">
                Enter a unique category name.
              </p>

            </div>

            {/* SUBMIT BUTTON */}

            <button
              type="submit"
              disabled={submitting || !formData.name.trim()}
              className="w-full flex justify-center py-3 px-4 rounded-lg text-white font-semibold bg-blue-700 hover:bg-blue-800 disabled:bg-gray-400 disabled:cursor-not-allowed transition"
            >

              {submitting
                ? "Updating Category..."
                : "Update Category"}

            </button>

            {/* CANCEL BUTTON */}

            <button
              type="button"
              onClick={() => navigate("/admin/categories")}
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

export default EditCategoryForm;
