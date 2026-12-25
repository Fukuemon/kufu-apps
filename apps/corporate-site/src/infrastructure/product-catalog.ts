import { getCollection } from "astro:content";

/** 取扱製品のカテゴリを、表示する順（order の昇順）で読む。 */
export const getProductCategories = async () =>
  (await getCollection("productCategories")).sort(
    (a, b) => a.data.order - b.data.order,
  );

/** カテゴリごとの取扱メーカーを、表示する順（order の昇順）で読む。 */
export const getCategoryMakers = async () =>
  (await getCollection("categoryMakers")).sort(
    (a, b) => a.data.order - b.data.order,
  );
