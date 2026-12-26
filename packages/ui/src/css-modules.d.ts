/**
 * 型を作っていない .module.css の import の型。index signature なので、無い class の名前を通す。
 * packages/ui と corporate-site は、cmk が generated/ に作る型が優先され、`pnpm typecheck` が無い class の名前を止める。型を作る前のエディタは、この宣言を読む。
 * corporate-site の型を作る前のエディタは、astro/client の同じ宣言を読む。
 */
/// <reference types="vite/client" />
