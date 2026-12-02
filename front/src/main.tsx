import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Route, Routes } from "react-router";

import "./index.css";
import App from "./App.tsx";
import { Provider } from "react-redux";
import { storeProduct } from "./redux/store.ts";
import { Header } from "./components/header/Index.tsx";
import { Toast } from "./components/toast/Index.tsx";
import { RecoverPayment } from "./components/recoverPayment/Index.tsx";
import { ProductDetail } from "./pages/productDetails/Index.tsx";
import { Transactions } from "./pages/transactions/Index.tsx";
import { TransactionResult } from "./pages/transactionResult/Index.tsx";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <Provider store={storeProduct}>
      <BrowserRouter>
        <RecoverPayment />
        <Toast />
        <Header />
        <Routes>
          <Route path="/" element={<App />}></Route>
          <Route path="/products/:uuid" element={<ProductDetail />}></Route>
          <Route path="/transactions" element={<Transactions />}></Route>
          <Route
            path="/transactions/:uuid"
            element={<TransactionResult />}
          ></Route>
        </Routes>
      </BrowserRouter>
    </Provider>
  </StrictMode>,
);
