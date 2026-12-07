import { mountApp } from "./ui/app";
import "./style.css";

const app = document.querySelector<HTMLElement>("#app");
if (!app) throw new Error("Missing application mount point.");
let dispose = mountApp(app);
window.addEventListener("pagehide", () => dispose());
window.addEventListener("pageshow", (event) => {
  if (event.persisted) dispose = mountApp(app);
});
if (import.meta.hot) import.meta.hot.dispose(() => dispose());
