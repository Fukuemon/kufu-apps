/**
 * 型を作っていない .module.css の import の型。index signature なので、無い class の名前を通す。
 * packages/ui は、cmk が generated/ に作る型が優先され、`pnpm typecheck` が無い class の名前を止める。型を作る前のエディタは、この宣言を読む。
 * corporate-site は astro/client から同じ宣言を読む。
 */
/// <reference types="vite/client" />
