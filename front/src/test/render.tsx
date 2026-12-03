import { combineReducers, configureStore } from "@reduxjs/toolkit";
import { render } from "@testing-library/react";
import type { ReactElement } from "react";
import { Provider } from "react-redux";
import { MemoryRouter, Route, Routes } from "react-router";
import { apiSlice } from "../redux/apiSlice";
import { checkoutSlice } from "../redux/checkoutSlice";
import { customerSlice } from "../redux/customerSlice";
import { historySlice } from "../redux/historySlice";
import { preferencesSlice } from "../redux/preferencesSlice";
import { toastSlice } from "../redux/toastSlice";

const rootReducer = combineReducers({
  [apiSlice.reducerPath]: apiSlice.reducer,
  [customerSlice.name]: customerSlice.reducer,
  [checkoutSlice.name]: checkoutSlice.reducer,
  [toastSlice.name]: toastSlice.reducer,
  [historySlice.name]: historySlice.reducer,
  [preferencesSlice.name]: preferencesSlice.reducer,
});

export const createTestStore = (
  preloadedState?: Partial<ReturnType<typeof rootReducer>>,
) =>
  configureStore({
    reducer: rootReducer,
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware().concat(apiSlice.middleware),
    preloadedState,
  });

export type TestStore = ReturnType<typeof createTestStore>;

interface IRenderOptions {
  store?: TestStore;
  route?: string;
  path?: string;
}

export const renderWithProviders = (
  ui: ReactElement,
  { store = createTestStore(), route = "/", path = "*" }: IRenderOptions = {},
) => {
  const view = render(
    <Provider store={store}>
      <MemoryRouter initialEntries={[route]}>
        <Routes>
          <Route path={path} element={ui} />
          <Route path="*" element={<p>Otra página</p>} />
        </Routes>
      </MemoryRouter>
    </Provider>,
  );
  return { ...view, store };
};
