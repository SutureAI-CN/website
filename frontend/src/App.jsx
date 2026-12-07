import React from "react";
import { I18nProvider } from "./i18n/index.jsx";
import HomePage from "./pages/HomePage.jsx";

export default function App() {
  return (
    <I18nProvider>
      <HomePage />
    </I18nProvider>
  );
}
