
import axios from "axios";

const API_BASE = "https://api2.buywaterh2o.com/api/products";

const getAuthHeaders = (token) => {
  if (!token) {
    throw new Error("Authentication token missing. Please log in again.");
  }

  return {
    Authorization: `Bearer ${token}`,
  };
};

// Fetch all products (public)
export const fetchProductsAPI = () =>
  axios.get(API_BASE);

// Fetch one product (public)
export const fetchProductByIdAPI = (id) =>
  axios.get(`${API_BASE}/${id}`);

// Create product
export const createProductAPI = (product) =>
  axios.post(API_BASE, product);
// export const createProductAPI = (product, token) =>
//   axios.post(API_BASE, product, {
//     headers: getAuthHeaders(token),
//   });


// export const createProductAPI = async (product, token) => {
//   if (!token) {
//     throw new Error("Authentication token is missing");
//   }

//   const response = await axios({
//     method: "POST",
//     url: API_BASE,
//     data: product,
//     headers: {
//       Authorization: `Bearer ${token}`,
//     },
//   });

//   return response;
// };



// Update product
export const updateProductAPI = (id, product, token) =>
  axios.put(`${API_BASE}/${id}`, product, {
    headers: getAuthHeaders(token),
  });

// Delete product
export const deleteProductAPI = (id) =>
  axios.delete(`${API_BASE}/${id}`, {
    // headers: getAuthHeaders(token),
  });
