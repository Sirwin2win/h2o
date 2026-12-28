
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";
import { jwtDecode } from "jwt-decode";

const API_URL = "https://api2.buywaterh2o.com/api/auth";

// ==========================================
// GET TOKEN
// ==========================================
const getToken = () => {
  if (typeof localStorage === "undefined") return null;
  return localStorage.getItem("token");
};

// ==========================================
// AUTH HEADERS
// ==========================================
const getAuthHeaders = () => {
  const token = getToken();

  return {
    Authorization: token ? `Bearer ${token}` : "",
    "Content-Type": "application/json",
  };
};

// ==========================================
// INITIAL USER FROM LOCAL STORAGE
// ==========================================
const getInitialUser = () => {
  const token = getToken();

  if (!token) return null;

  try {
    const decoded = jwtDecode(token);

    if (!decoded.exp || decoded.exp * 1000 <= Date.now()) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      return null;
    }

    let savedUser = {};

    try {
      savedUser = JSON.parse(
        localStorage.getItem("user") || "{}"
      );
    } catch {
      savedUser = {};
    }

    return {
      ...savedUser,
      id: savedUser.id ?? decoded.id,
      email: savedUser.email ?? decoded.email,
      roles:
        savedUser.roles ||
        decoded.roles ||
        (decoded.role ? [decoded.role] : []),
      token,
    };

  } catch (err) {
    console.error("Invalid token:", err);

    localStorage.removeItem("token");
    localStorage.removeItem("user");

    return null;
  }
};

// ==========================================
// FETCH ALL USERS
// ==========================================
export const fetchUsers = createAsyncThunk(
  "users/fetchUsers",
  async (_, thunkAPI) => {
    try {
      const response = await axios.get(API_URL, {
        headers: getAuthHeaders(),
      });

      return response.data.users || [];

    } catch (err) {
      return thunkAPI.rejectWithValue(
        err.response?.data || {
          message: err.message,
        }
      );
    }
  }
);

// ==========================================
// FETCH PERMISSIONS
// ==========================================
export const fetchPermissions = createAsyncThunk(
  "auth/fetchPermissions",
  async (_, thunkAPI) => {
    try {
      const token = getToken();

      if (!token) {
        return thunkAPI.rejectWithValue({
          message: "Authentication required. Please log in again.",
        });
      }

      const response = await axios.get(
        `${API_URL}/permissions`,
        {
          headers: getAuthHeaders(),
        }
      );

      return response.data.permissions || [];

    } catch (err) {
      return thunkAPI.rejectWithValue(
        err.response?.data || {
          message: "Failed to fetch permissions",
        }
      );
    }
  }
);

// ==========================================
// FETCH ROLES
// ==========================================
export const fetchRoles = createAsyncThunk(
  "auth/fetchRoles",
  async (_, thunkAPI) => {
    try {
      const response = await axios.get(
        `${API_URL}/roles`,
        {
          headers: getAuthHeaders(),
        }
      );

      return response.data.roles || [];

    } catch (err) {
      return thunkAPI.rejectWithValue(
        err.response?.data || {
          message: err.message,
        }
      );
    }
  }
);

// ==========================================
// FETCH ROLE PERMISSIONS
// ==========================================
export const fetchRolePermissions = createAsyncThunk(
  "auth/fetchRolePermissions",
  async (roleId, thunkAPI) => {
    try {
      const response = await axios.get(
        `${API_URL}/roles/${roleId}/permissions`,
        {
          headers: getAuthHeaders(),
        }
      );

      return response.data.permissions || [];

    } catch (err) {
      return thunkAPI.rejectWithValue(
        err.response?.data || {
          message: err.message,
        }
      );
    }
  }
);

// ==========================================
// ASSIGN PERMISSIONS TO ROLE
// ==========================================
export const assignRolePermissions = createAsyncThunk(
  "auth/assignRolePermissions",
  async ({ roleId, permissionIds }, thunkAPI) => {
    try {
      const response = await axios.put(
        `${API_URL}/roles/${roleId}/permissions`,
        { permissionIds },
        {
          headers: getAuthHeaders(),
        }
      );

      return response.data;

    } catch (err) {
      return thunkAPI.rejectWithValue(
        err.response?.data || {
          message: err.message,
        }
      );
    }
  }
);

// ==========================================
// DELETE USER
// ==========================================
export const deleteMe = createAsyncThunk(
  "users/deleteMe",
  async (id, thunkAPI) => {
    try {
      await axios.delete(
        `${API_URL}/${id}`,
        {
          headers: getAuthHeaders(),
        }
      );

      return id;

    } catch (err) {
      return thunkAPI.rejectWithValue(
        err.response?.data || {
          message: err.message,
        }
      );
    }
  }
);

// ==========================================
// UPDATE USER ROLE
// ==========================================
export const updateRole = createAsyncThunk(
  "auth/updateRole",
  async ({ id, role }, thunkAPI) => {
    try {
      const response = await axios.put(
        `${API_URL}/users/${id}/role`,
        { role },
        {
          headers: getAuthHeaders(),
        }
      );

      return response.data;

    } catch (err) {
      return thunkAPI.rejectWithValue(
        err.response?.data || {
          message: err.message,
        }
      );
    }
  }
);

// ==========================================
// REGISTER
// ==========================================
export const register = createAsyncThunk(
  "auth/register",
  async (
    { name, email, password, address, phone },
    thunkAPI
  ) => {
    try {
      const response = await axios.post(
        `${API_URL}/register`,
        {
          name,
          email,
          password,
          address,
          phone,
        }
      );

      return response.data;

    } catch (err) {
      return thunkAPI.rejectWithValue(
        err.response?.data || {
          message: "Something went wrong",
        }
      );
    }
  }
);

// ==========================================
// LOGIN
// ==========================================
export const login = createAsyncThunk(
  "auth/login",
  async ({ email, password }, thunkAPI) => {
    try {
      const response = await axios.post(
        `${API_URL}/login`,
        { email, password }
      );

      const { token, user } = response.data;

      if (!token) {
        return thunkAPI.rejectWithValue({
          message: "No authentication token returned",
        });
      }

      // Save token
      localStorage.setItem("token", token);

      // Save user
      if (user) {
        localStorage.setItem(
          "user",
          JSON.stringify(user)
        );
      }

      return response.data;

    } catch (err) {
      return thunkAPI.rejectWithValue(
        err.response?.data || {
          message: "Something went wrong. Please try again.",
        }
      );
    }
  }
);

// ==========================================
// LOGOUT
// ==========================================
export const logout = createAsyncThunk(
  "auth/logout",
  async () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
  }
);

// ==========================================
// AUTH SLICE
// ==========================================
const authSlice = createSlice({
  name: "auth",

  initialState: {
    user: getInitialUser(),
    token: getToken(),

    users: [],
    status: "idle",
    RegStatus: "idle",
    PermStatus: "idle",

    error: null,
    initialized: true,

    permissions: [],
    rolesPerm: [],
    roles: [],

    rolesStatus: "idle",
    assignStatus: "idle",
    rolesPermStatus: "idle",
    assignSuccess: false,
  },

  reducers: {
    setCredentials: (state, action) => {
      const { user, token } = action.payload;

      state.user = {
        ...user,
        token,
      };

      state.token = token;
      state.initialized = true;

      localStorage.setItem("token", token);
      localStorage.setItem("user", JSON.stringify(user));
    },
  },

  extraReducers: (builder) => {
    builder

      // FETCH USERS
      .addCase(fetchUsers.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })

      .addCase(fetchUsers.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.users = action.payload || [];
      })

      .addCase(fetchUsers.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload;
      })

      // FETCH PERMISSIONS
      .addCase(fetchPermissions.pending, (state) => {
        state.PermStatus = "loading";
        state.error = null;
      })

      .addCase(fetchPermissions.fulfilled, (state, action) => {
        state.PermStatus = "succeeded";
        state.permissions = action.payload || [];
      })

      .addCase(fetchPermissions.rejected, (state, action) => {
        state.PermStatus = "failed";
        state.error = action.payload;
      })

      // FETCH ROLES
      .addCase(fetchRoles.pending, (state) => {
        state.rolesStatus = "loading";
        state.error = null;
      })

      .addCase(fetchRoles.fulfilled, (state, action) => {
        state.rolesStatus = "succeeded";
        state.roles = action.payload || [];
      })

      .addCase(fetchRoles.rejected, (state, action) => {
        state.rolesStatus = "failed";
        state.error = action.payload;
      })

      // FETCH ROLE PERMISSIONS
      .addCase(fetchRolePermissions.pending, (state) => {
        state.rolesPermStatus = "loading";
        state.error = null;
      })

      .addCase(fetchRolePermissions.fulfilled, (state, action) => {
        state.rolesPermStatus = "succeeded";
        state.rolesPerm = action.payload || [];
      })

      .addCase(fetchRolePermissions.rejected, (state, action) => {
        state.rolesPermStatus = "failed";
        state.error = action.payload;
      })

      // ASSIGN ROLE PERMISSIONS
      .addCase(assignRolePermissions.pending, (state) => {
        state.assignStatus = "loading";
        state.assignSuccess = false;
        state.error = null;
      })

      .addCase(assignRolePermissions.fulfilled, (state) => {
        state.assignStatus = "succeeded";
        state.assignSuccess = true;
      })

      .addCase(assignRolePermissions.rejected, (state, action) => {
        state.assignStatus = "failed";
        state.assignSuccess = false;
        state.error = action.payload;
      })

      // UPDATE ROLE
      .addCase(updateRole.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })

      .addCase(updateRole.fulfilled, (state, action) => {
        state.status = "succeeded";

        const updatedUser =
          action.payload.user || action.payload;

        const index = state.users.findIndex(
          (user) =>
            String(user.id) === String(updatedUser.id)
        );

        if (index !== -1) {
          state.users[index] = {
            ...state.users[index],
            ...updatedUser,
          };
        }

        if (
          state.user &&
          String(state.user.id) === String(updatedUser.id)
        ) {
          state.user = {
            ...state.user,
            ...updatedUser,
          };

          localStorage.setItem(
            "user",
            JSON.stringify(state.user)
          );
        }
      })

      .addCase(updateRole.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload;
      })

      // REGISTER
      .addCase(register.pending, (state) => {
        state.RegStatus = "loading";
        state.error = null;
      })

      .addCase(register.fulfilled, (state) => {
        state.RegStatus = "succeeded";
      })

      .addCase(register.rejected, (state, action) => {
        state.RegStatus = "failed";
        state.error =
          action.payload?.message || "Registration failed";
      })

      // LOGIN
      .addCase(login.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })

      
.addCase(login.fulfilled, (state, action) => {
  state.status = "succeeded";

  const { token, user } = action.payload;

  state.token = token;

  try {
    const decoded = jwtDecode(token);

    state.user = {
      ...(user || {}),
      id: user?.id ?? decoded.id,
      email: user?.email ?? decoded.email,
      roles:
        user?.roles ||
        decoded.roles ||
        (decoded.role ? [decoded.role] : []),
      permissions:
        user?.permissions ||
        decoded.permissions ||
        [],
      token,
    };

    state.permissions =
      user?.permissions ||
      decoded.permissions ||
      [];

    state.initialized = true;

    // Save authentication data
    localStorage.setItem("token", token);

    localStorage.setItem(
      "user",
      JSON.stringify(state.user)
    );

  } catch (err) {
    console.error("Token decode failed:", err);

    state.error = "Unable to decode login token";
    state.status = "failed";
  }
})


      .addCase(login.rejected, (state, action) => {
        state.status = "failed";
        state.error =
          action.payload?.message || "Login failed";
      })

      // LOGOUT
      .addCase(logout.fulfilled, (state) => {
        state.user = null;
        state.token = null;

        state.users = [];
        state.permissions = [];
        state.rolesPerm = [];
        state.roles = [];

        state.status = "idle";
        state.RegStatus = "idle";
        state.PermStatus = "idle";

        state.rolesStatus = "idle";
        state.rolesPermStatus = "idle";
        state.assignStatus = "idle";

        state.assignSuccess = false;
        state.error = null;
        state.initialized = true;
      })

      // DELETE USER
      .addCase(deleteMe.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })

      .addCase(deleteMe.fulfilled, (state, action) => {
        state.status = "succeeded";

        state.users = state.users.filter(
          (user) =>
            String(user.id) !== String(action.payload)
        );

        if (
          state.user &&
          String(state.user.id) === String(action.payload)
        ) {
          state.user = null;
          state.token = null;

          localStorage.removeItem("token");
          localStorage.removeItem("user");
        }
      })

      .addCase(deleteMe.rejected, (state, action) => {
        state.status = "failed";

        state.error =
          action.payload?.message ||
          action.payload ||
          "Something went wrong";
      });
  },
});

// ==========================================
// EXPORT ACTIONS
// ==========================================
export const { setCredentials } = authSlice.actions;

export default authSlice.reducer;
