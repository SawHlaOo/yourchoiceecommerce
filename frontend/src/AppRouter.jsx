import { createBrowserRouter, RouterProvider, useLocation } from 'react-router';
import { lazy, Suspense } from 'react';
import { SkeletonLoader } from './components/ui';
import App from './App';
import NotFound from './pages/NotFound';
import ProtectedRoute from './components/ProtectedRoute';

const Admin = lazy(() => import('./pages/Admin'));
const AdminLogin = lazy(() => import('./pages/AdminLogin'));
const Home = lazy(() => import('./pages/Home'));
const Login = lazy(() => import('./pages/Login'));
const ProductCardDetail = lazy(() => import('./pages/ProductCardDetail'));
const Profile = lazy(() => import('./pages/Profile'));
const Register = lazy(() => import('./pages/Register'));
const Wishlist = lazy(() => import('./pages/Wishlist'));
const WishlistAccess = lazy(() => import('./pages/WishlistAccess'));
const Hairstyles = lazy(() => import('./pages/Hairstyles'));
const Cart = lazy(() => import('./pages/Cart'));

function page(Component, key) {
  return (
    <Suspense fallback={<div className="mx-auto max-w-7xl py-10"><SkeletonLoader lines={4} /></div>}>
      <Component key={key} />
    </Suspense>
  );
}

function HomeRoute() {
  const location = useLocation();
  return page(Home, location.key);
}

const router = createBrowserRouter([
  {
    path: '/',
    element: <App />,
    errorElement: <NotFound />,
    children: [
      { index: true, element: <HomeRoute /> },
      { path: 'login', element: page(Login) },
      { path: 'admin/login', element: page(AdminLogin) },
      { path: 'register', element: page(Register) },
      { path: 'wishlist-access', element: page(WishlistAccess) },
      { path: 'products/:id', element: page(ProductCardDetail) },
      { path: 'product-card/:id', element: page(ProductCardDetail) },
      { path: 'hairstyles', element: page(Hairstyles) },
      { path: 'cart', element: <ProtectedRoute />, children: [{ index: true, element: page(Cart) }] },
      {
        element: <ProtectedRoute />,
        children: [
          { path: 'profile/:id', element: page(Profile) },
          { path: 'wishlist', element: page(Wishlist) },
          {
            path: 'admin',
            element: <ProtectedRoute requiredRole="ADMIN" />,
            children: [{ index: true, element: page(Admin) }]
          }
        ]
      }
    ]
  }
]);

export default function AppRouter() {
  return <RouterProvider router={router} />;
}
