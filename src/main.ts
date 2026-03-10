import "./styles/index.css";
import { mountApp } from "./app/mount-app";

const app = document.querySelector<HTMLDivElement>("#app");

if (app) {
  void mountApp(app);
}
