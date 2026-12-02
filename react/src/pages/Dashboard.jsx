import { Navigate, Route, Routes } from 'react-router-dom';
import App from '../App.jsx';
import MainLayout from '../layouts/MainLayout.jsx';
import AgentLayout from '../layouts/AgentLayout.jsx';
import ProtectedRoute from '../components/ProtectedRoute.jsx';
import ProfilePage from './client/ProfilePage.jsx';
import ChangePasswordPage from './client/ChangePasswordPage.jsx';
import CatalogPage from './client/CatalogPage.jsx';
import ProductPage from './client/ProductPage.jsx';
import CartPage from './client/CartPage.jsx';
import PaymentReturnPage from './client/PaymentReturnPage.jsx';
import CreateAgentPage from './agent/CreateAgentPage.jsx';
import CategoryFormPage from './agent/CategoryFormPage.jsx';
import CategoryListPage from './agent/CategoryListPage.jsx';
import CategoryEditPage from './agent/CategoryEditPage.jsx';
import CategoryDeletePage from './agent/CategoryDeletePage.jsx';
import ProductFormPage from './agent/ProductFormPage.jsx';
import OrderHistoryPage from './client/OrderHistoryPage.jsx';
import OrderDetailPage from './client/OrderDetailPage.jsx';
import ProductArchivePage from './agent/ProductArchivePage.jsx';
import ProductsPage from './agent/ProductsPage.jsx';
import ClientsPage from './agent/ClientsPage.jsx';

export default function DashboardRoutes() {
  return (
    <Routes>
      <Route element={<ProtectedRoute />}>
        <Route path="/" element={<MainLayout />}>
          <Route index element={<Navigate to="catalog" replace />} />
          <Route path="profile" element={<ProfilePage />} />
          <Route path="change-password" element={<ChangePasswordPage />} />
          <Route path="catalog" element={<CatalogPage />} />
          <Route path="products/:id" element={<ProductPage />} />
          <Route path="cart" element={<CartPage />} />
          <Route path="orders" element={<OrderHistoryPage />} />
          <Route path="orders/:id" element={<OrderDetailPage />} />
          <Route path="payment/return" element={<PaymentReturnPage />} />
        </Route>
      </Route>

      {}
      <Route path="/agent" element={<AgentLayout />}>
        <Route index element={<Navigate to="products/new" replace />} />
        <Route path="agents/new" element={<CreateAgentPage />} /> {}
        <Route path="clients" element={<ClientsPage />} />
        <Route path="categories" element={<CategoryListPage />} /> {}
        <Route path="categories/new" element={<CategoryFormPage />} /> {}
        <Route path="categories/:id/edit" element={<CategoryEditPage />} /> {}
        <Route path="categories/:id/delete" element={<CategoryDeletePage />} /> {}
        <Route path="products" element={<ProductsPage />} /> {}
        <Route path="products/new" element={<ProductFormPage />} /> {}
        <Route path="products/:id/edit" element={<ProductFormPage />} /> {}
        <Route path="products/:id/archive" element={<ProductArchivePage />} /> {}
      </Route>

      <Route path="/login" element={<App />} />
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}
