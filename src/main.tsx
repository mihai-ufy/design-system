import { render } from "@solidjs/web";
import "../packages/core/src/index";
import { App } from "./docs/App";

render(() => <App />, document.getElementById("root")!);
