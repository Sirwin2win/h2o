
import axios from "axios";

const API_BASE = "https://api2.buywaterh2o.com/api/category";

// ==========================================
// GET ALL CATEGORIES (PUBLIC)
// ==========================================

export const fetchCategoriesAPI = () => {
  return axios.get(API_BASE);
};

// ==========================================
// GET SINGLE CATEGORY (PUBLIC)
// ==========================================

export const fetchCategoryByIdAPI = (id) => {
  return axios.get(`${API_BASE}/${id}`);
};

// ==========================================
// CREATE CATEGORY (ADMIN ONLY)
// ==========================================

export const createCategoryAPI = (category) => {
  return axios.post(
    API_BASE,
    category,
    // {
    //   headers: {
    //     Authorization: `Bearer ${token}`,
    //   },
    // }
  );
};
// export const createCategoryAPI = (category, token) => {
//   return axios.post(
//     API_BASE,
//     category,
//     {
//       headers: {
//         Authorization: `Bearer ${token}`,
//       },
//     }
//   );
// };

// ==========================================
// UPDATE CATEGORY (ADMIN ONLY)
// ==========================================

export const updateCategoryAPI = (id, category) => {
  return axios.put(
    `${API_BASE}/${id}`,
    category,
    // {
    //   headers: {
    //     Authorization: `Bearer ${token}`,
    //   },
    // }
  );
};
// export const updateCategoryAPI = (id, category, token) => {
//   return axios.put(
//     `${API_BASE}/${id}`,
//     category,
//     {
//       headers: {
//         Authorization: `Bearer ${token}`,
//       },
//     }
//   );
// };

// ==========================================
// DELETE CATEGORY (ADMIN ONLY)
// ==========================================

export const deleteCategoryAPI = (id) => {
  return axios.delete(
    `${API_BASE}/${id}`,
    // {
    //   headers: {
    //     Authorization: `Bearer ${token}`,
    //   },
    // }
  );
};
// export const deleteCategoryAPI = (id, token) => {
//   return axios.delete(
//     `${API_BASE}/${id}`,
//     {
//       headers: {
//         Authorization: `Bearer ${token}`,
//       },
//     }
//   );
// };
