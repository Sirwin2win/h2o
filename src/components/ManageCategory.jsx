
import React, { useEffect } from "react";

import {
  FaRegTrashAlt,
  FaRegEdit,
  FaPlus,
  FaTags,
  FaSyncAlt,
  FaUser
} from "react-icons/fa";

import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";

import {
  deleteCategory,
  fetchCategories
} from "../features/category/categorySlice";

const ManageCategory = () => {
  const dispatch = useDispatch();

  // ==========================================
  // REDUX STATE
  // ==========================================

  const {
    categories = [],
    status,
    error
  } = useSelector((state) => state.categories);

  const auth = useSelector((state) => state.auth);

  const user = auth?.user;

  // ==========================================
  // NORMALIZE PERMISSIONS
  // ==========================================

  const normalizePermissions = (items) => {
    if (!Array.isArray(items)) return [];

    return items
      .map((permission) => {
        if (typeof permission === "string") {
          return permission.trim().toLowerCase();
        }

        return permission?.name?.trim().toLowerCase();
      })
      .filter(Boolean);
  };

  const permissions = [
    ...new Set([
      ...normalizePermissions(auth?.permissions),
      ...normalizePermissions(user?.permissions)
    ])
  ];

  // ==========================================
  // PERMISSION CHECKS
  // ==========================================

  const canView = permissions.includes("categories.view");
  const canCreate = permissions.includes("categories.create");
  const canEdit = permissions.includes("categories.edit");
  const canDelete = permissions.includes("categories.delete");

  const hasActions = canEdit || canDelete;

  // ==========================================
  // FETCH CATEGORIES
  // ==========================================

  useEffect(() => {
    if (status === "idle") {
      dispatch(fetchCategories());
    }
  }, [status, dispatch]);

  // ==========================================
  // REFRESH CATEGORIES
  // ==========================================

  const handleRefresh = () => {
    dispatch(fetchCategories());
  };

  // ==========================================
  // DELETE CATEGORY
  // ==========================================

  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this category?"
    );

    if (!confirmed) return;

    try {
      await dispatch(deleteCategory(id)).unwrap();
    } catch (err) {
      console.error("Delete category error:", err);

      window.alert(
        err?.message ||
        err?.error ||
        (typeof err === "string" ? err : null) ||
        "Unable to delete category."
      );
    }
  };

  // ==========================================
  // LOADING
  // ==========================================

  if (status === "loading" && categories.length === 0) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 gap-4">

        <FaSyncAlt className="text-3xl text-blue-700 animate-spin" />

        <p className="text-gray-600 font-medium">
          Loading categories...
        </p>

      </div>
    );
  }

  // ==========================================
  // ERROR
  // ==========================================

  if (status === "failed" && categories.length === 0) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-gray-50">

        <p className="text-red-600 text-center mb-5">
          {typeof error === "string"
            ? error
            : error?.message || "Unable to load categories."}
        </p>

        <button
          onClick={handleRefresh}
          className="bg-blue-700 hover:bg-blue-800 text-white px-6 py-3 rounded-lg"
        >
          Try Again
        </button>

      </div>
    );
  }

  // ==========================================
  // MAIN UI
  // ==========================================

  return (
    <div className="min-h-screen bg-gray-100 p-3 sm:p-5 lg:p-8">

      <div className="max-w-7xl mx-auto">

        {/* HEADER */}

        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-7">

          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-800">
              Category Management
            </h1>

            <p className="text-gray-500 mt-1">
              Manage your product categories here.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">

            <button
              onClick={handleRefresh}
              disabled={status === "loading"}
              className="flex items-center justify-center gap-2 bg-white border border-gray-300 text-gray-700 px-4 py-3 rounded-lg hover:bg-gray-50 disabled:opacity-50"
            >
              <FaSyncAlt className={status === "loading" ? "animate-spin" : ""} />
              Refresh
            </button>

            {canCreate && (
              <Link
                to="/create-category"
                className="flex items-center justify-center gap-2 bg-blue-700 hover:bg-blue-800 text-white px-5 py-3 rounded-lg font-semibold"
              >
                <FaPlus />
                Add Category
              </Link>
            )}

          </div>

        </div>

        {/* STATISTICS */}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-7">

          <div className="bg-white p-5 rounded-xl shadow-sm">

            <div className="flex items-center gap-4">

              <div className="bg-blue-100 p-4 rounded-xl">
                <FaTags className="text-2xl text-blue-700" />
              </div>

              <div>
                <p className="text-gray-500 text-sm">
                  Total Categories
                </p>

                <h2 className="text-2xl font-bold text-gray-800">
                  {categories.length}
                </h2>
              </div>

            </div>

          </div>

          <div className="bg-white p-5 rounded-xl shadow-sm">

            <div className="flex items-center gap-4">

              <div className="bg-green-100 p-4 rounded-xl">
                <FaUser className="text-2xl text-green-700" />
              </div>

              <div>
                <p className="text-gray-500 text-sm">
                  Logged in as
                </p>

                <h2 className="text-lg font-bold text-gray-800 break-words">
                  {user?.name || user?.email || "User"}
                </h2>

                <p className="text-xs text-gray-500">
                  {Array.isArray(user?.roles)
                    ? user.roles.map((role) =>
                        typeof role === "string"
                          ? role
                          : role?.name
                      ).filter(Boolean).join(", ")
                    : "Account"}
                </p>
              </div>

            </div>

          </div>

        </div>

        {/* PERMISSION NOTICE */}

        {!canCreate && !hasActions && canView && (
          <div className="bg-blue-50 border border-blue-200 text-blue-800 p-4 rounded-lg mb-6">
            You have permission to view categories only.
          </div>
        )}

        {/* CATEGORY CONTAINER */}

        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">

          <div className="p-4 sm:p-5 border-b flex flex-col sm:flex-row sm:justify-between sm:items-center gap-2">

            <div>
              <h2 className="text-lg font-bold text-gray-800">
                All Categories
              </h2>

              <p className="text-sm text-gray-500">
                {categories.length} category(s) available
              </p>
            </div>

            {status === "loading" && categories.length > 0 && (
              <p className="text-sm text-blue-600">
                Updating categories...
              </p>
            )}

          </div>

          {/* REFRESH ERROR */}

          {status === "failed" && categories.length > 0 && (
            <div className="bg-red-50 text-red-700 p-4 text-sm">
              {typeof error === "string"
                ? error
                : error?.message || "Unable to refresh categories."}
            </div>
          )}

          {/* PERMISSION CHECK */}

          {!canView ? (

            <div className="p-10 text-center">

              <FaTags className="mx-auto text-4xl text-gray-300 mb-4" />

              <h3 className="text-lg font-semibold text-gray-800">
                Category access unavailable
              </h3>

              <p className="text-gray-500 mt-2">
                Your account does not currently have the categories.view permission.
              </p>

            </div>

          ) : (

            <div className="overflow-x-auto">

              <table className="w-full min-w-[550px] text-left">

                <thead className="bg-gray-50 text-gray-600 text-xs sm:text-sm uppercase">

                  <tr>
                    <th className="px-5 py-4">ID</th>

                    <th className="px-5 py-4">
                      Category Name
                    </th>

                    {hasActions && (
                      <th className="px-5 py-4 text-center">
                        Actions
                      </th>
                    )}
                  </tr>

                </thead>

                <tbody>

                  {categories.length > 0 ? (

                    categories.map((cat) => (

                      <tr
                        key={cat.id}
                        className="border-b hover:bg-gray-50 transition"
                      >

                        <td className="px-5 py-4 text-gray-600">
                          {cat.id}
                        </td>

                        <td className="px-5 py-4 font-medium text-gray-800">
                          {cat.name}
                        </td>

                        {hasActions && (

                          <td className="px-5 py-4">

                            <div className="flex justify-center items-center gap-5">

                              {canEdit && (
                                <Link
                                  to={`/edit-category/${cat.id}`}
                                  title="Edit Category"
                                  aria-label={`Edit ${cat.name}`}
                                  className="text-orange-500 hover:text-orange-700"
                                >
                                  <FaRegEdit size={20} />
                                </Link>
                              )}

                              {canDelete && (
                                <button
                                  type="button"
                                  onClick={() => handleDelete(cat.id)}
                                  title="Delete Category"
                                  aria-label={`Delete ${cat.name}`}
                                  className="text-red-500 hover:text-red-700"
                                >
                                  <FaRegTrashAlt size={19} />
                                </button>
                              )}

                            </div>

                          </td>

                        )}

                      </tr>

                    ))

                  ) : (

                    <tr>
                      <td
                        colSpan={hasActions ? 3 : 2}
                        className="text-center py-14 text-gray-500"
                      >

                        <FaTags className="mx-auto text-4xl text-gray-300 mb-3" />

                        <p>No categories found.</p>

                        {canCreate && (
                          <Link
                            to="/create-category"
                            className="inline-block mt-4 text-blue-700 font-semibold hover:underline"
                          >
                            Create your first category
                          </Link>
                        )}

                      </td>
                    </tr>

                  )}

                </tbody>

              </table>

            </div>

          )}

        </div>

      </div>

    </div>
  );
};

export default ManageCategory;
