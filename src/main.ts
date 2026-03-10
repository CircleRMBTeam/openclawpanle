import "./styles.css";
import { renderNodeEnvironment } from "./features/node-environment";

const app = document.querySelector<HTMLDivElement>("#app");

if (app) {
  void renderNodeEnvironment(app);
}
