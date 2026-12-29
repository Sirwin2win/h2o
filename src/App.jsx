// import './App.css'
import Sidebar from "./components/Sidebar";
import Cart from "./components/Cart";
import { useState } from "react";
import Home from "./pages/Home";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Layout from "./pages/Layout";
import About from "./pages/About";
import Contact from "./pages/Contact";
import Product from "./pages/Product";
// import ProductDetail from './components/ProductDetail'
import Login from "./pages/Login";
import DetailPage from "./components/DetailPage";
import ShoppingCartCard from "./components/ShoppingCartCard";
// import Sidebar from './components/Sidebar'
import CheckoutForm from "./forms/CheckoutForm";
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";
import Manage from "./pages/Manage";
import EditProductForm from "./forms/EditProductForm";
import ManageProducts from "./components/ManageProducts";
import ManageCategory from "./components/ManageCategory";
import ResetEmailForm from "./forms/ResetEmailForm";
import RegisterForm from "./forms/RegisterForm";
import ResetPassword from "./forms/ResetPassword";
import ProtectedRoute from "./components/ProtectedRoute";
import Dealer from "./components/Dealer";
import UserRoleForm from "./forms/UserRoleForm";
// import { ToastContainer } from 'react-toastify';
import "react-toastify/dist/ReactToastify.css";
import AuthStatusDisplay from "./components/AuthStatusDisplay";
import ProductStatusDisplay from "./components/ProductStatusDisplay";
import ProductForm from "./forms/ProductForm";
import PaymentSuccess from "./components/PaymentSuccess";
import Pay from "./components/Pay";
import Orders from "./components/Orders";
import OrderDetail from "./components/OrderDetail";
import TransactionsSuccessful from "./components/TransactionsSuccessful";
import Delete from "./components/Delete";
import PrivacyPolicy from "./components/PrivacyPolicy";
import PaymentFailed from "./components/PaymentFailed";
import { AssignPermissions } from "./components/AssignPermissions";
import EditCategoryForm from "./forms/EditCategoryForm";
import CategoryForm from "./forms/CategoryForm";

function App() {
  return (
    <BrowserRouter>
      <AuthStatusDisplay />
      <ProductStatusDisplay />
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/product" element={<Product />} />
          {/* <Route path='/product/:id' element={<ProductDetail />} /> */}
          <Route path="/product/:id" element={<DetailPage />} />
          <Route path="/edit/:id" element={<EditProductForm />} />
          <Route path="/edit-category/:id" element={<EditCategoryForm />} />
          <Route path="/create-product" element={<ProductForm />} />
          <Route path="/create-category" element={<CategoryForm />} />
          <Route path="/pay" element={<Pay />} />
          <Route path="/payment-success" element={<PaymentSuccess />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<RegisterForm />} />
          <Route path="/sirwin/cpeurw/delete" element={<Delete />} />
          <Route path="/privacy-policy" element={<PrivacyPolicy />} />
           <Route path="/payment/failed" element={<PaymentFailed />} />
           <Route path="/order" element={<Orders />} />
           
          <Route
            path="/cart"
            element={
              <ProtectedRoute>
                <ShoppingCartCard />
              </ProtectedRoute>
            }
          />
          <Route path="/checkout" element={<CheckoutForm />} />
          <Route
            path="/manage"
            element={
              // <ProtectedRoute>
              <Manage />
              // </ProtectedRoute>
            }
          />
          <Route
            path="/sidebar"
            element={
              <ProtectedRoute>
                <Sidebar />
              </ProtectedRoute>
            }
          >
            <Route path="manage-product" element={<ManageProducts />} />
            <Route path="manage-category" element={<ManageCategory />} />
            <Route path="order/:userId" element={<OrderDetail />} />
            <Route path="role" element={<UserRoleForm />} />
            <Route path="assign-permissions" element={<AssignPermissions />} />
            <Route
              path="transaction-success"
              element={<TransactionsSuccessful />}
            />
          </Route>
          <Route path="reset-email" element={<ResetEmailForm />} />
          <Route path="/reset-password" element={<ResetPassword />} />
          <Route path="/dealer" element={<Dealer />} />
         
        </Route>
      </Routes>
      {/* <ToastContainer /> */}
    </BrowserRouter>
  );
}

export default App;
