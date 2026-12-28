/// <reference types="vite/client" />
declare module '*/load-content.mjs' {
  export function loadContent(): unknown;
  export function loadFormulas(): unknown;
  export function loadMocks(): unknown;
}
declare module 'virtual:content-index' {
  const index: Record<string, { id: string; level: number; topic?: string }[]>;
  export default index;
}
