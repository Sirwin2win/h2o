
import React, { useEffect, useMemo, useState } from "react";
import {
  GlobeAltIcon,
  CpuChipIcon,
  HeartIcon,
  BanknotesIcon,
  ArrowPathIcon,
} from "@heroicons/react/24/outline";

import { useDispatch, useSelector } from "react-redux";
import { fetchProducts } from "../features/productSlice";

// API configuration
const IMAGE_BASE_URL = "https://api2.buywaterh2o.com";

// Product categories
const categories = [
  {
    name: "All",
    id: null,
    icon: GlobeAltIcon,
  },
  {
    name: "Bottled Water",
    id: 20,
    icon: CpuChipIcon,
  },
  {
    name: "Sachet Water",
    id: 19,
    icon: HeartIcon,
  },
  {
    name: "Dispenser Water",
    id: 21,
    icon: BanknotesIcon,
  },
];

const CategoryTabs = () => {
  const dispatch = useDispatch();

  // Redux state
  const {
    products = [],
    status,
    error,
  } = useSelector((state) => state.products);

  // Active category
  const [activeTab, setActiveTab] = useState("All");

  // Fetch products
  useEffect(() => {
    if (status === "idle") {
      dispatch(fetchProducts());
    }
  }, [status, dispatch]);

  // Filter products
  const filteredProducts = useMemo(() => {
    const selectedCategory = categories.find(
      (category) => category.name === activeTab
    );

    if (!selectedCategory || selectedCategory.id === null) {
      return products;
    }

    return products.filter(
      (product) =>
        Number(product.categoryId) === selectedCategory.id
    );
  }, [products, activeTab]);

  // Image URL helper
  const getImageUrl = (image) => {
    if (!image) return "";

    if (/^https?:\/\//i.test(image)) {
      return image;
    }

    return `${IMAGE_BASE_URL}/${String(image).replace(/^\/+/, "")}`;
  };

  // Loading state
  if (status === "loading") {
    return (
      <div className="flex flex-col items-center justify-center py-16">
        <ArrowPathIcon className="h-8 w-8 animate-spin text-blue-700" />

        <p className="mt-3 text-gray-500">
          Loading products...
        </p>
      </div>
    );
  }

  // Error state
  if (status === "failed") {
    return (
      <div className="text-center py-16 px-4">
        <p className="text-red-600 mb-4">
          {typeof error === "string"
            ? error
            : "Unable to load products. Please try again."}
        </p>

        <button
          onClick={() => dispatch(fetchProducts())}
          className="px-6 py-2 bg-blue-700 text-white rounded-lg hover:bg-blue-800 transition"
        >
          Try Again
        </button>
      </div>
    );
  }

  return (
    <section className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">

      {/* Heading */}
      <div className="text-center mb-8">
        <p className="text-blue-700 font-semibold uppercase tracking-wider text-sm">
          Our Products
        </p>

        <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 mt-2">
          Explore Our Water Categories
        </h2>

        <p className="text-gray-500 mt-3 max-w-2xl mx-auto">
          Discover quality drinking water products for your
          home, office and everyday needs.
        </p>
      </div>

      {/* Category Tabs */}
      <div
        className="flex flex-wrap justify-center gap-2 sm:gap-3 border-b border-gray-200 pb-5"
        role="tablist"
        aria-label="Product categories"
      >
        {categories.map(({ name, icon: Icon }) => {
          const isActive = activeTab === name;

          return (
            <button
              key={name}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActiveTab(name)}
              className={`
                flex items-center gap-2 px-4 py-3
                text-sm font-semibold rounded-lg
                transition-all duration-200
                focus:outline-none focus:ring-2
                focus:ring-blue-500 focus:ring-offset-2
                ${
                  isActive
                    ? "bg-blue-700 text-white shadow-md"
                    : "bg-gray-100 text-gray-600 hover:bg-blue-50 hover:text-blue-700"
                }
              `}
            >
              <Icon className="h-5 w-5" />

              {name}
            </button>
          );
        })}
      </div>

      {/* Product Count */}
      <div className="flex justify-between items-center mt-7 mb-5">
        <h3 className="text-lg font-semibold text-gray-800">
          {activeTab === "All"
            ? "All Products"
            : activeTab}
        </h3>

        <span className="text-sm text-gray-500">
          {filteredProducts.length}{" "}
          {filteredProducts.length === 1 ? "Product" : "Products"}
        </span>
      </div>

      {/* Products Grid */}
      {filteredProducts.length === 0 ? (

        <div className="text-center py-16 bg-gray-50 rounded-xl">
          <GlobeAltIcon className="h-12 w-12 text-gray-300 mx-auto" />

          <h3 className="text-lg font-semibold text-gray-700 mt-4">
            No products found
          </h3>

          <p className="text-gray-500 mt-2">
            There are currently no products in this category.
          </p>

          {activeTab !== "All" && (
            <button
              onClick={() => setActiveTab("All")}
              className="mt-5 text-blue-700 font-semibold hover:underline"
            >
              View all products
            </button>
          )}
        </div>

      ) : (

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">

          {filteredProducts.map((product) => (

            <article
              key={product.id}
              className="group bg-white border border-gray-200 rounded-xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300"
            >

              {/* Product Image */}
              <div className="relative bg-gray-50 overflow-hidden h-64">

                {product.image ? (
                  <img
                    src={getImageUrl(product.image)}
                    alt={product.title || "Water product"}
                    loading="lazy"
                    className="w-full h-full object-contain p-5 group-hover:scale-105 transition-transform duration-300"
                    onError={(e) => {
                      e.currentTarget.onerror = null;
                      e.currentTarget.src = "/images/product-placeholder.png";
                    }}
                  />
                ) : (
                  <div className="flex items-center justify-center h-full text-gray-400">
                    No image available
                  </div>
                )}

              </div>

              {/* Product Information */}
              <div className="p-5">

                <p className="text-xs uppercase tracking-wider text-blue-700 font-semibold mb-2">
                  {categories.find(
                    (category) =>
                      category.id === Number(product.categoryId)
                  )?.name || "Water Product"}
                </p>

                <h3 className="text-lg font-bold text-gray-900 line-clamp-1">
                  {product.title}
                </h3>

                <p className="text-sm text-gray-500 mt-2 line-clamp-3 min-h-[60px]">
                  {product.description || "Quality drinking water for your everyday needs."}
                </p>

                <div className="mt-4 pt-4 border-t border-gray-100 flex justify-between items-center">

                  <span className="text-lg font-bold text-blue-700">
                    ₦{Number(product.price || 0).toLocaleString("en-NG")}
                  </span>

                  <span className="text-xs text-gray-400">
                    BuyWaterH2O
                  </span>

                </div>

              </div>

            </article>

          ))}

        </div>

      )}

    </section>
  );
};

export default CategoryTabs;
