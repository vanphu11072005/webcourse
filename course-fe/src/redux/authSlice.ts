import axios from "axios";
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import type { LoginForm, UserRes } from "../types/auth";
import { authService } from "../services/authService";

type AuthState = {
  isAuthenticated: boolean | null;
  user: UserRes | null;
  accessToken?: string;
  loading: boolean;
  error: string | null;
};

const initialState: AuthState = {
  isAuthenticated: null,
  user: null,
  accessToken: undefined,
  loading: false,
  error: null,
};

// 🔹 Đăng nhập
export const signin = createAsyncThunk(
  "auth/signin",
  async (payload: LoginForm, { rejectWithValue }) => {
    try {
      const response = await authService.signin(payload);
      return response;
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        return rejectWithValue(err.response?.data || "Lỗi không xác định");
      }
      return rejectWithValue("Lỗi không xác định");
    }
  }
);

// 🔹 Đăng xuất
export const signout = createAsyncThunk(
  "auth/signout",
  async (_, { rejectWithValue }) => {
    try {
      const response = await authService.signout();
      return response;
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        return rejectWithValue(err.response?.data || "Lỗi không xác định");
      }
      return rejectWithValue("Lỗi không xác định");
    }
  }
);

// 🔹 Lấy thông tin user hiện tại
export const fetchCurrentUser = createAsyncThunk(
  "auth/fetchCurrentUser",
  async (_, { rejectWithValue }) => {
    try {
      const response = await authService.getMe();
      return response;
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        return rejectWithValue(err.response?.data || "Lỗi không xác định");
      }
      return rejectWithValue("Lỗi không xác định");
    }
  }
);

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      // =============== SIGNIN ===============
      .addCase(signin.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(signin.fulfilled, (state, action) => {
        state.loading = false;
        state.isAuthenticated = true;
        state.accessToken = action.payload?.accessToken;
        state.user = action.payload.user || null;

        // ✅ Lưu token vào localStorage
        localStorage.setItem(
          "me",
          JSON.stringify({ 
            accessToken: action.payload.accessToken,
          })
        );
      })
      .addCase(signin.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })

      // =============== SIGNOUT ===============
      .addCase(signout.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(signout.fulfilled, (state) => {
        state.loading = false;
        state.isAuthenticated = false;
        state.user = null;
        state.accessToken = undefined;
        localStorage.removeItem("me"); // Xóa localStorage
      })
      .addCase(signout.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })

      // =============== FETCH CURRENT USER ===============
      .addCase(fetchCurrentUser.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchCurrentUser.fulfilled, (state, action) => {
        state.loading = false;
        state.isAuthenticated = true;
        state.user = action.payload;
      })
      .addCase(fetchCurrentUser.rejected, (state) => {
        state.loading = false;
        state.isAuthenticated = false;
        state.user = null;
        state.accessToken = undefined;
        localStorage.removeItem("me");
      });
  },
});

export default authSlice.reducer;
