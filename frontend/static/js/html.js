/** Bind HTM tagged templates to React 18 createElement (zero-build JSX alternative). */
import htm from "https://cdn.jsdelivr.net/npm/htm@3.1.1/dist/htm.module.js";

export const React = window.React;
export const ReactDOM = window.ReactDOM;
export const html = htm.bind(React.createElement);
