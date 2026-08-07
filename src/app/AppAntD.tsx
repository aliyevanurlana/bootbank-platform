import { ConfigProvider } from 'antd';
import { BrowserRouter, Routes, Route, Navigate } from "react-router";
import { AuthProvider, useAuth } from "./contexts/AuthContext";
import { ProtectedRoute } from "./components/ProtectedRoute";
import { AppLayoutAntD } from "./components/layouts/AppLayoutAntD";
import { LoginPageAntD } from "./pages/auth/LoginPageAntD";
import { OTPPageAntD } from "./pages/auth/OTPPageAntD";
import { ForgotPasswordPageAntD } from "./pages/auth/ForgotPasswordPageAntD";
import { WelcomePageAntD } from "./pages/WelcomePageAntD";
import { CardsDashboard } from "./pages/cards/CardsDashboard";
import { MyCards } from "./pages/cards/MyCards";
import { Transactions } from "./pages/cards/Transactions";
import { DepositsDashboard } from "./pages/deposits/DepositsDashboard";
import { MyDeposits } from "./pages/deposits/MyDeposits";
import { OpenDeposit } from "./pages/deposits/OpenDeposit";
import { CreditDashboard } from "./pages/credit/CreditDashboard";
import { LoanApplication } from "./pages/credit/LoanApplication";
import { MyLoans } from "./pages/credit/MyLoans";
import { LoanCalculator } from "./pages/credit/LoanCalculator";
import { antdTheme } from './theme/antd-config';

function AuthRedirect() {
  const { isAuthenticated } = useAuth();
  return isAuthenticated ? <Navigate to="/welcome" replace /> : <Navigate to="/auth/login" replace />;
}

export default function AppAntD() {
  return (
    <ConfigProvider theme={antdTheme}>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<AuthRedirect />} />

            <Route path="/auth/login" element={<LoginPageAntD />} />
            <Route path="/auth/otp" element={<OTPPageAntD />} />
            <Route path="/auth/forgot-password" element={<ForgotPasswordPageAntD />} />

            <Route
              path="/"
              element={
                <ProtectedRoute>
                  <AppLayoutAntD />
                </ProtectedRoute>
              }
            >
              <Route path="welcome" element={<WelcomePageAntD />} />

              {/* === CARDS MODULE === */}
              <Route path="cards" element={<CardsDashboard />} />
              <Route path="cards/my-cards" element={<MyCards />} />
              <Route path="cards/transactions" element={<Transactions />} />

              {/* === DEPOSITS MODULE === */}
              <Route path="deposits" element={<DepositsDashboard />} />
              <Route path="deposits/my-deposits" element={<MyDeposits />} />
              <Route path="deposits/open" element={<OpenDeposit />} />

              {/* === CREDIT MODULE === */}
              <Route path="credit" element={<CreditDashboard />} />
              <Route path="credit/apply" element={<LoanApplication />} />
              <Route path="credit/my-loans" element={<MyLoans />} />
              <Route path="credit/calculator" element={<LoanCalculator />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ConfigProvider>
  );
}
