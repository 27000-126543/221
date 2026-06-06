import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { useAppStore } from "./store/useAppStore";
import MainLayout from "./components/layout/MainLayout";
import Login from "./pages/auth/Login";
import UserDashboard from "./pages/user/UserDashboard";
import ChargingMonitor from "./pages/user/ChargingMonitor";
import BookingManagement from "./pages/user/BookingManagement";
import OrderPayment from "./pages/user/OrderPayment";
import ComplaintFeedback from "./pages/user/ComplaintFeedback";
import StationManagement from "./pages/admin/StationManagement";
import WorkOrderManagement from "./pages/engineer/WorkOrderManagement";
import FinanceReports from "./pages/finance/FinanceReports";
import ExecutiveDashboard from "./pages/executive/ExecutiveDashboard";
import MessageCenter from "./pages/shared/MessageCenter";
import Profile from "./pages/shared/Profile";
import { useEffect } from "react";

const ProtectedRoute = ({ children, allowedRoles }: { children: JSX.Element; allowedRoles?: string[] }) => {
  const { currentUser } = useAppStore();
  
  if (!currentUser) {
    return <Navigate to="/login" replace />;
  }
  
  if (allowedRoles && !allowedRoles.includes(currentUser.role)) {
    return <Navigate to="/" replace />;
  }
  
  return children;
};

function App() {
  const { currentUser } = useAppStore();

  useEffect(() => {
    const savedUser = localStorage.getItem('currentUser');
    if (savedUser) {
      useAppStore.setState({ currentUser: JSON.parse(savedUser) });
    }
  }, []);

  const getDefaultRoute = () => {
    if (!currentUser) return '/login';
    switch (currentUser.role) {
      case 'user': return '/user/dashboard';
      case 'admin': return '/admin/stations';
      case 'engineer': return '/engineer/workorders';
      case 'finance': return '/finance/reports';
      case 'executive': return '/executive/dashboard';
      default: return '/login';
    }
  };

  return (
    <Router>
      <Routes>
        <Route path="/login" element={
          currentUser ? <Navigate to={getDefaultRoute()} replace /> : <Login />
        } />
        
        <Route path="/" element={
          currentUser ? <Navigate to={getDefaultRoute()} replace /> : <Navigate to="/login" replace />
        } />

        <Route path="/user" element={
          <ProtectedRoute allowedRoles={['user']}>
            <MainLayout />
          </ProtectedRoute>
        }>
          <Route path="dashboard" element={<UserDashboard />} />
          <Route path="charging" element={<ChargingMonitor />} />
          <Route path="booking" element={<BookingManagement />} />
          <Route path="orders" element={<OrderPayment />} />
          <Route path="complaints" element={<ComplaintFeedback />} />
          <Route path="messages" element={<MessageCenter />} />
          <Route path="profile" element={<Profile />} />
        </Route>

        <Route path="/admin" element={
          <ProtectedRoute allowedRoles={['admin']}>
            <MainLayout />
          </ProtectedRoute>
        }>
          <Route path="stations" element={<StationManagement />} />
          <Route path="messages" element={<MessageCenter />} />
          <Route path="profile" element={<Profile />} />
        </Route>

        <Route path="/engineer" element={
          <ProtectedRoute allowedRoles={['engineer']}>
            <MainLayout />
          </ProtectedRoute>
        }>
          <Route path="workorders" element={<WorkOrderManagement />} />
          <Route path="messages" element={<MessageCenter />} />
          <Route path="profile" element={<Profile />} />
        </Route>

        <Route path="/finance" element={
          <ProtectedRoute allowedRoles={['finance']}>
            <MainLayout />
          </ProtectedRoute>
        }>
          <Route path="reports" element={<FinanceReports />} />
          <Route path="messages" element={<MessageCenter />} />
          <Route path="profile" element={<Profile />} />
        </Route>

        <Route path="/executive" element={
          <ProtectedRoute allowedRoles={['executive']}>
            <MainLayout />
          </ProtectedRoute>
        }>
          <Route path="dashboard" element={<ExecutiveDashboard />} />
          <Route path="messages" element={<MessageCenter />} />
          <Route path="profile" element={<Profile />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
}

export default App;
