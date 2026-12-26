import React from 'react';

const symbols = [
  <><path fill="#ffb73c" d="M2 5h7v2h12v12H2z"/><path fill="#ffd961" d="M2 10h20l-2 10H2z"/><path stroke="white" d="M5 13h6"/></>,
  <><path fill="#ffda52" d="M9 4h6v2h3v8h-2v2h-1v2H9v-2H8v-2H6V6h3z"/><path d="M9 21h6M12 1v2M2 10h2m16 0h2M3 3l2 2m14 0 2-2M10 11l2 2 2-2m-2 2v4"/></>,
  <><path fill="#8ddcb0" d="M4 3h15v18H4z"/><path fill="#edfff3" d="M7 3h12v18H7z"/><path d="M10 8h6m-6 4h6m-6 4h4M2 7h3m-3 5h3m-3 5h3"/></>,
  <><path fill="#96c9fe" d="M2 4h20v16H2z"/><path fill="#e6f6ff" d="M2 8h20v12H2z"/><path d="m9 11-3 3 3 3m6-6 3 3-3 3m-2-7-2 8"/></>,
  <><path fill="#b6a3ed" d="M14 6h5v6h-5zm-2 9h8v2h2v3H12z"/><path fill="#ffcd97" d="M6 4h7v8H6z"/><path fill="#78caef" d="M5 14h8v2h3v5H2v-5h3z"/></>,
  <><path fill="#52d5ac" d="M2 4h20v13H10l-5 4v-4H2z"/><path d="m7 10 4 3 6-6"/></>,
  <><path fill="#a7dcfc" d="M2 5h8l2 2 2-2h8v14h-8l-2 2-2-2H2z"/><path d="M12 7v13M5 10h4m-4 4h4m6-4h4m-4 4h4"/></>,
  <><path fill="#ffcc81" d="M2 21V10l6 3v-3l6 3V4h5l2 17z"/><path d="M5 16h2m2 0h2m2 0h2m2 0h1M14 8h5"/></>,
];
export default function Pixel({ id }) {
  return <svg aria-hidden="true" width="36" height="36" viewBox="0 0 24 24" shapeRendering="crispEdges" fill="none" stroke="#18324a" strokeWidth="1.5">{symbols[id]}</svg>;
}
