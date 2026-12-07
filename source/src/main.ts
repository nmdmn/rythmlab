import { foundation } from "./app";
import "./style.css";

const app = document.querySelector<HTMLElement>("#app");
if (!app) throw new Error("Missing application mount point.");

const heading = document.createElement("h1");
heading.textContent = foundation.title;
const status = document.createElement("p");
status.textContent = foundation.status;
app.append(heading, status);
