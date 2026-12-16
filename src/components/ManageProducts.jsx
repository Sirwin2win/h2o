
import React, { useEffect } from 'react';
import {
  FaRegTrashAlt,
  FaRegEdit,
  FaPlus,
  FaBoxOpen
} from 'react-icons/fa';

import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';

import {
  fetchProducts,
  deleteProduct
} from '../features/productSlice';

const ManageProducts = () => {
  const dispatch = useDispatch();

  const { products, status, error } = useSelector(
    (state) => state.products
  );

  const { user, permissions = [] } = useSelector(
    (state) => state.auth
  );

  // PERMISSION CHECKS
  const canCreate = permissions.includes('products.create');
  const canEdit = permissions.includes('products.edit');
  const canDelete = permissions.includes('products.delete');

  const hasActions = canEdit || canDelete;

  // FETCH PRODUCTS
  useEffect(() => {
    if (status === 'idle') {
      dispatch(fetchProducts());
    }
  }, [status, dispatch]);

  // DELETE PRODUCT
  const handleDelete = (id) => {
    if (window.confirm('Are you sure you want to delete this product?')) {
      dispatch(deleteProduct(id));
    }
  };

  // LOADING
  if (status === 'loading') {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <p className="text-lg font-semibold text-blue-700">
          Loading products...
        </p>
      </div>
    );
  }

  // ERROR
  if (status === 'failed') {
    return (
      <div className="text-center text-red-600 p-6">
        Error: {error}
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 p-4 md:p-8">

      {/* HEADER */}
      <div className="flex flex-col md:flex-row justify-between items-center mb-8 gap-4">

        <div>
          <h1 className="text-2xl font-bold text-gray-800">
            Product Management
          </h1>

          <p className="text-gray-500 mt-1">
            Manage your store products here.
          </p>
        </div>

        {canCreate && (
          <Link
            to="/create-product"
            className="flex items-center gap-2 bg-blue-700 hover:bg-blue-800 text-white px-5 py-3 rounded-lg font-semibold transition"
          >
            <FaPlus />
            Add New Product
          </Link>
        )}

      </div>

      {/* STATISTICS */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">

        <div className="bg-white p-6 rounded-xl shadow-sm">
          <div className="flex items-center gap-3">
            <FaBoxOpen className="text-3xl text-blue-700" />

            <div>
              <p className="text-gray-500 text-sm">
                Total Products
              </p>

              <h2 className="text-2xl font-bold">
                {products?.length || 0}
              </h2>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm">
          <p className="text-gray-500 text-sm">
            Logged in as
          </p>

          <h2 className="text-xl font-bold">
            {user?.name || 'User'}
          </h2>
        </div>

      </div>

      {/* PRODUCTS TABLE */}
      <div className="bg-white rounded-xl shadow-sm overflow-hidden">

        <div className="p-5 border-b">
          <h2 className="text-lg font-bold text-gray-800">
            All Products
          </h2>

          {!canCreate && !hasActions && (
            <p className="text-sm text-gray-500 mt-1">
              You have permission to view products only.
            </p>
          )}
        </div>

        <div className="overflow-x-auto">

          <table className="w-full text-left">

            <thead className="bg-gray-100 text-gray-600 text-sm">
              <tr>
                <th className="px-6 py-4">ID</th>
                <th className="px-6 py-4">PRODUCT</th>
                <th className="px-6 py-4">IMAGE</th>
                <th className="px-6 py-4">PRICE</th>

                {hasActions && (
                  <th className="px-6 py-4 text-center">
                    ACTIONS
                  </th>
                )}
              </tr>
            </thead>

            <tbody>

              {products?.length > 0 ? (

                products.map((product) => (

                  <tr
                    key={product.id}
                    className="border-b hover:bg-gray-50 transition"
                  >

                    <td className="px-6 py-4 text-gray-600">
                      {product.id}
                    </td>

                    <td className="px-6 py-4 font-medium text-gray-800">
                      {product.title}
                    </td>

                    <td className="px-6 py-4">
                      <img
                        src={`https://api2.buywaterh2o.com/${product.image}`}
                        alt={product.title}
                        className="w-16 h-16 object-cover rounded-lg"
                      />
                    </td>

                    <td className="px-6 py-4 font-semibold text-gray-800">
                      ₦{Number(product.price).toLocaleString()}
                    </td>

                    {hasActions && (
                      <td className="px-6 py-4">
                        <div className="flex justify-center items-center gap-4">

                          {canEdit && (
                            <Link
                              to={`/edit/${product.id}`}
                              title="Edit Product"
                              className="text-orange-500 hover:text-orange-700"
                            >
                              <FaRegEdit size={20} />
                            </Link>
                          )}

                          {canDelete && (
                            <button
                              onClick={() => handleDelete(product.id)}
                              title="Delete Product"
                              className="text-red-500 hover:text-red-700"
                            >
                              <FaRegTrashAlt size={20} />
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
                    colSpan={hasActions ? 5 : 4}
                    className="text-center py-12 text-gray-500"
                  >
                    No products found.
                  </td>
                </tr>

              )}

            </tbody>

          </table>

        </div>

      </div>

    </div>
  );
};

export default ManageProducts;
