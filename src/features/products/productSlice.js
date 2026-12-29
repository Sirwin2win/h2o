// src/features/products/productSlice.js

import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import * as productAPI from "./productApi";


// Thunks
export const fetchProducts = createAsyncThunk(
  "products/fetchProducts",
  async (_, thunkAPI) => {
    try {
      const response = await productAPI.fetchProductsAPI();
      return response.data; // assuming your API returns array of products
    } catch (err) {
      return thunkAPI.rejectWithValue(err.response?.data || err.message);
    }
  },
);

export const fetchProduct = createAsyncThunk(
  "products/fetchProduct",
  async (id, thunkAPI) => {
    try {
      const response = await productAPI.fetchProductByIdAPI(id);
      return response.data;
    } catch (err) {
      return thunkAPI.rejectWithValue(err.response?.data || err.message);
    }
  },
);



export const addProduct = createAsyncThunk(
  "products/addProduct",
  async (product, thunkAPI) => {
    try {
      // const token = thunkAPI.getState().auth.user?.token;

      // console.log("TOKEN EXISTS:", !!token);

      const response = await productAPI.createProductAPI(
        product,
        // token
      );

      return response.data;

    } catch (err) {
      console.error(
        "CREATE PRODUCT ERROR:",
        err.response?.data || err.message
      );

      return thunkAPI.rejectWithValue(
        err.response?.data || {
          message: err.message,
        }
      );
    }
  }
);
// export const addProduct = createAsyncThunk(
//   "products/addProduct",
//   async (product, thunkAPI) => {
//     try {
//       const token = thunkAPI.getState().auth.user?.token;

//       console.log("TOKEN EXISTS:", !!token);

//       const response = await productAPI.createProductAPI(
//         product,
//         token
//       );

//       return response.data;

//     } catch (err) {
//       console.error(
//         "CREATE PRODUCT ERROR:",
//         err.response?.data || err.message
//       );

//       return thunkAPI.rejectWithValue(
//         err.response?.data || {
//           message: err.message,
//         }
//       );
//     }
//   }
// );

export const updateProduct = createAsyncThunk(
  "products/updateProduct",
  async ({ id, updatedFields }, thunkAPI) => {
    try {
      const token = thunkAPI.getState().auth.user?.token;

      const response = await productAPI.updateProductAPI(
        id,
        updatedFields,
        token
      );

      return response.data;

    } catch (err) {
      console.error(
        "UPDATE PRODUCT ERROR:",
        err.response?.data || err.message
      );

      return thunkAPI.rejectWithValue(
        err.response?.data || {
          message: err.message,
        }
      );
    }
  }
);

export const deleteProduct = createAsyncThunk(
  "products/deleteProduct",
  async (id, thunkAPI) => {
    try {
      // const token = thunkAPI.getState().auth.user?.token;

      await productAPI.deleteProductAPI(id);

      return id;

    } catch (err) {
      console.error(
        "DELETE PRODUCT ERROR:",
        err.response?.data || err.message
      );

      return thunkAPI.rejectWithValue(
        err.response?.data || {
          message: err.message,
        }
      );
    }
  }
);


// Slice

const productSlice = createSlice({
  name: "products",
  initialState: {
    products: [],
    currentProduct: null, // for editing / viewing one
    status: "idle", // 'idle' | 'loading' | 'succeeded' | 'failed'
    addStatus: "idle", // 'idle' | 'loading' | 'succeeded' | 'failed'
    error: null,
  },
  reducers: {
    // optional non-async actions
    clearCurrentProduct(state) {
      state.currentProduct = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // fetch all products
      .addCase(fetchProducts.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(fetchProducts.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.products = action.payload;
      })
      .addCase(fetchProducts.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload;
      })

      // fetch one product
      .addCase(fetchProduct.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(fetchProduct.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.currentProduct = action.payload;
      })
      .addCase(fetchProduct.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload;
      })

      // add product
      .addCase(addProduct.pending, (state) => {
        state.addStatus = "loading";
        state.error = null;
      })
      .addCase(addProduct.fulfilled, (state, action) => {
        state.addStatus = "succeeded";
        state.products.push(action.payload);
      })
      .addCase(addProduct.rejected, (state, action) => {
        state.addStatus = "failed";
        state.error = action.payload;
      })

      // update product
      .addCase(updateProduct.pending, (state) => {
  state.status = "updating";
  state.error = null;
})

.addCase(updateProduct.fulfilled, (state, action) => {
  state.status = "succeeded";

  const updated = action.payload.product;

  if (updated) {
    const index = state.products.findIndex(
      (p) => Number(p.id) === Number(updated.id)
    );

    if (index !== -1) {
      state.products[index] = updated;
    }

    if (
      state.currentProduct &&
      Number(state.currentProduct.id) === Number(updated.id)
    ) {
      state.currentProduct = updated;
    }
  }
})

.addCase(updateProduct.rejected, (state, action) => {
  state.status = "failed";
  state.error = action.payload;
})

      // delete product
      .addCase(deleteProduct.pending, (state) => {
  state.status = "loading";
  state.error = null;
})

.addCase(deleteProduct.fulfilled, (state, action) => {
  state.status = "succeeded";

  state.products = state.products.filter(
    (product) => String(product.id) !== String(action.payload)
  );

  if (
    state.currentProduct &&
    String(state.currentProduct.id) === String(action.payload)
  ) {
    state.currentProduct = null;
  }
})

.addCase(deleteProduct.rejected, (state, action) => {
  state.status = "failed";
  state.error = action.payload;
});
  },
});
export const { clearCurrentProduct } = productSlice.actions;
export default productSlice.reducer;
