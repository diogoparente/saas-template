"use client";

import i18next from "i18next";
import { initReactI18next } from "react-i18next";
import { getOptions } from "./settings";

import common from "./en/common.json";
import validation from "./en/validation.json";

i18next
  .use(initReactI18next)
  .init({
    ...getOptions(),
    lng: "en",
    resources: {
      en: { common, validation },
    },
    interpolation: {
      escapeValue: false,
    },
  });

export default i18next;
