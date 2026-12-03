import { StrictMode, Suspense } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Route, Routes } from "react-router";

import "./index.css";
import App from "./App.tsx";
import { Provider } from "react-redux";
import { storeProduct } from "./redux/store.ts";
import { Header } from "./components/header/Index.tsx";
import { Toast } from "./components/toast/Index.tsx";
import { PaymentTracker } from "./components/paymentTracker/Index.tsx";
import { Loader } from "./components/loader/Index.tsx";
import { PreferencesProvider } from "./preferences/PreferencesProvider.tsx";
import {
  ProductDetail,
  TransactionResult,
  Transactions,
} from "./pages/lazy.ts";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <Provider store={storeProduct}>
      <PreferencesProvider>
        <BrowserRouter>
          <PaymentTracker />
          <Toast />
          <Header />
          <Suspense fallback={<Loader />}>
            <Routes>
              <Route path="/" element={<App />}></Route>
              <Route path="/products/:uuid" element={<ProductDetail />}></Route>
              <Route path="/transactions" element={<Transactions />}></Route>
              <Route
                path="/transactions/:uuid"
                element={<TransactionResult />}
              ></Route>
            </Routes>
          </Suspense>
        </BrowserRouter>
      </PreferencesProvider>
    </Provider>
  </StrictMode>,
);
