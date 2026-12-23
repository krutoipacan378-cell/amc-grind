/// <reference types="vite/client" />
declare module '*/load-content.mjs' {
  export function loadContent(): unknown;
  export function loadFormulas(): unknown;
}
declare module 'virtual:content-index' {
  const index: Record<string, { id: string; level: number }[]>;
  export default index;
}
