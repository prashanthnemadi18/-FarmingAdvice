/** Crisp Lucide-style SVG icon components (zero emojis). */
const React = window.React;

function Svg({ size = 20, strokeWidth = 2, className = "", children, ...rest }) {
  return React.createElement(
    "svg",
    {
      xmlns: "http://www.w3.org/2000/svg",
      width: size,
      height: size,
      viewBox: "0 0 24 24",
      fill: "none",
      stroke: "currentColor",
      strokeWidth,
      strokeLinecap: "round",
      strokeLinejoin: "round",
      className: `icon ${className}`.trim(),
      "aria-hidden": "true",
      ...rest,
    },
    children
  );
}

const el = React.createElement;

export const Icons = {
  Sprout: (p) => el(Svg, p, el("path", { d: "M7 20h10" }), el("path", { d: "M10 20c5.5-2.5.8-6.4 3-10" }), el("path", { d: "M9.5 9.4c1.1.8 1.8 2.2 2.3 3.7-2 .4-3.5.4-4.8-.3-1.2-.6-2.3-1.9-3-4.2 2.8-.5 4.4 0 5.5.8z" }), el("path", { d: "M14.1 6a7 7 0 0 0-1.1 4c1.9-.1 3.3-.6 4.3-1.4 1-1 1.6-2.3 1.7-4.6-2.7.1-4 1-4.9 2z" })),
  Leaf: (p) => el(Svg, p, el("path", { d: "M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z" }), el("path", { d: "M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12" })),
  Calendar: (p) => el(Svg, p, el("path", { d: "M8 2v4" }), el("path", { d: "M16 2v4" }), el("rect", { width: 18, height: 18, x: 3, y: 4, rx: 2 }), el("path", { d: "M3 10h18" })),
  BookOpen: (p) => el(Svg, p, el("path", { d: "M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" }), el("path", { d: "M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" })),
  Wallet: (p) => el(Svg, p, el("path", { d: "M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1" }), el("path", { d: "M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4" })),
  Sparkles: (p) => el(Svg, p, el("path", { d: "M12 3l1.9 5.8a2 2 0 0 0 1.3 1.3L21 12l-5.8 1.9a2 2 0 0 0-1.3 1.3L12 21l-1.9-5.8a2 2 0 0 0-1.3-1.3L3 12l5.8-1.9a2 2 0 0 0 1.3-1.3L12 3z" })),
  ArrowRight: (p) => el(Svg, p, el("path", { d: "M5 12h14" }), el("path", { d: "m12 5 7 7-7 7" })),
  ArrowLeft: (p) => el(Svg, p, el("path", { d: "m12 19-7-7 7-7" }), el("path", { d: "M19 12H5" })),
  Search: (p) => el(Svg, p, el("circle", { cx: 11, cy: 11, r: 8 }), el("path", { d: "m21 21-4.3-4.3" })),
  MapPin: (p) => el(Svg, p, el("path", { d: "M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" }), el("circle", { cx: 12, cy: 10, r: 3 })),
  Droplets: (p) => el(Svg, p, el("path", { d: "M7 16.3c2.2 0 4-1.83 4-4.05 0-1.16-.57-2.26-1.71-3.19S7.29 6.75 7 5.3c-.29 1.45-1.14 2.84-2.29 3.76S3 11.1 3 12.25c0 2.22 1.8 4.05 4 4.05z" }), el("path", { d: "M12.56 6.6A10.97 10.97 0 0 0 14 3.02c.5 2.5 2 4.9 4 6.5s3 3.5 3 5.5a6.98 6.98 0 0 1-11.91 4.97" })),
  Layers: (p) => el(Svg, p, el("polygon", { points: "12 2 2 7 12 12 22 7 12 2" }), el("polyline", { points: "2 17 12 22 22 17" }), el("polyline", { points: "2 12 12 17 22 12" })),
  Sun: (p) => el(Svg, p, el("circle", { cx: 12, cy: 12, r: 4 }), el("path", { d: "M12 2v2" }), el("path", { d: "M12 20v2" }), el("path", { d: "m4.93 4.93 1.41 1.41" }), el("path", { d: "m17.66 17.66 1.41 1.41" }), el("path", { d: "M2 12h2" }), el("path", { d: "M20 12h2" }), el("path", { d: "m6.34 17.66-1.41 1.41" }), el("path", { d: "m19.07 4.93-1.41 1.41" })),
  Clock: (p) => el(Svg, p, el("circle", { cx: 12, cy: 12, r: 10 }), el("polyline", { points: "12 6 12 12 16 14" })),
  Download: (p) => el(Svg, p, el("path", { d: "M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" }), el("polyline", { points: "7 10 12 15 17 10" }), el("line", { x1: 12, x2: 12, y1: 15, y2: 3 })),
  History: (p) => el(Svg, p, el("path", { d: "M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" }), el("path", { d: "M3 3v5h5" }), el("path", { d: "M12 7v5l4 2" })),
  TrendingUp: (p) => el(Svg, p, el("polyline", { points: "22 7 13.5 15.5 8.5 10.5 2 17" }), el("polyline", { points: "16 7 22 7 22 13" })),
  TrendingDown: (p) => el(Svg, p, el("polyline", { points: "22 17 13.5 8.5 8.5 13.5 2 7" }), el("polyline", { points: "16 17 22 17 22 11" })),
  Trash: (p) => el(Svg, p, el("path", { d: "M3 6h18" }), el("path", { d: "M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" }), el("path", { d: "M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" })),
  Plus: (p) => el(Svg, p, el("path", { d: "M5 12h14" }), el("path", { d: "M12 5v14" })),
  Mail: (p) => el(Svg, p, el("rect", { width: 20, height: 16, x: 2, y: 4, rx: 2 }), el("path", { d: "m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" })),
  Lock: (p) => el(Svg, p, el("rect", { width: 18, height: 11, x: 3, y: 11, rx: 2, ry: 2 }), el("path", { d: "M7 11V7a5 5 0 0 1 10 0v4" })),
  User: (p) => el(Svg, p, el("path", { d: "M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" }), el("circle", { cx: 12, cy: 7, r: 4 })),
  Phone: (p) => el(Svg, p, el("path", { d: "M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" })),
  LogOut: (p) => el(Svg, p, el("path", { d: "M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" }), el("polyline", { points: "16 17 21 12 16 7" }), el("line", { x1: 21, x2: 9, y1: 12, y2: 12 })),
  Menu: (p) => el(Svg, p, el("line", { x1: 4, x2: 20, y1: 12, y2: 12 }), el("line", { x1: 4, x2: 20, y1: 6, y2: 6 }), el("line", { x1: 4, x2: 20, y1: 18, y2: 18 })),
  X: (p) => el(Svg, p, el("path", { d: "M18 6 6 18" }), el("path", { d: "m6 6 12 12" })),
  CheckCircle: (p) => el(Svg, p, el("circle", { cx: 12, cy: 12, r: 10 }), el("path", { d: "m9 12 2 2 4-4" })),
  AlertTriangle: (p) => el(Svg, p, el("path", { d: "m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z" }), el("path", { d: "M12 9v4" }), el("path", { d: "M12 17h.01" })),
  Info: (p) => el(Svg, p, el("circle", { cx: 12, cy: 12, r: 10 }), el("path", { d: "M12 16v-4" }), el("path", { d: "M12 8h.01" })),
  Globe: (p) => el(Svg, p, el("circle", { cx: 12, cy: 12, r: 10 }), el("path", { d: "M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20" }), el("path", { d: "M2 12h20" })),
  ShieldCheck: (p) => el(Svg, p, el("path", { d: "M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z" }), el("path", { d: "m9 12 2 2 4-4" })),
  LayoutGrid: (p) => el(Svg, p, el("rect", { width: 7, height: 7, x: 3, y: 3, rx: 1 }), el("rect", { width: 7, height: 7, x: 14, y: 3, rx: 1 }), el("rect", { width: 7, height: 7, x: 14, y: 14, rx: 1 }), el("rect", { width: 7, height: 7, x: 3, y: 14, rx: 1 })),
  Bug: (p) => el(Svg, p, el("path", { d: "m8 2 1.88 1.88" }), el("path", { d: "M14.12 3.88 16 2" }), el("path", { d: "M9 7.13v-1a3.003 3.003 0 1 1 6 0v1" }), el("path", { d: "M12 20c-3.3 0-6-2.7-6-6v-3a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v3c0 3.3-2.7 6-6 6" }), el("path", { d: "M12 20v-9" }), el("path", { d: "M6.53 9C4.6 8.8 3 7.1 3 5" }), el("path", { d: "M6 13H2" }), el("path", { d: "M3 21c0-2.1 1.7-3.9 3.8-4" }), el("path", { d: "M20.97 5c0 2.1-1.6 3.8-3.5 4" }), el("path", { d: "M22 13h-4" }), el("path", { d: "M17.2 17c2.1.1 3.8 1.9 3.8 4" })),
  Award: (p) => el(Svg, p, el("circle", { cx: 12, cy: 8, r: 6 }), el("path", { d: "M15.477 12.89 17 22l-5-3-5 3 1.523-9.11" })),
  BarChart: (p) => el(Svg, p, el("line", { x1: 12, x2: 12, y1: 20, y2: 10 }), el("line", { x1: 18, x2: 18, y1: 20, y2: 4 }), el("line", { x1: 6, x2: 6, y1: 20, y2: 16 })),
};
