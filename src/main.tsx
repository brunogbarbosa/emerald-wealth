import { setUpLanding } from "./landing";
import "./styles.css";

if (import.meta.env.DEV) {
  void Promise.all([
    import("react"),
    import("react-dom"),
    import("react-dom/client"),
    import("./App"),
  ]).then(([{ createElement }, { flushSync }, { createRoot }, { default: App }]) => {
    const root = createRoot(document.getElementById("root")!);
    flushSync(() => root.render(createElement(App)));
    setUpLanding();
  });
} else {
  setUpLanding();
}
