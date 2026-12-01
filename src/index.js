
import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { Provider } from "react-redux";

import "bootstrap/dist/css/bootstrap.css";
import "./index.css";

import App from "./App";
import store from "./redux/store/store";
import reportWebVitals from "./reportWebVitals";

const root = ReactDOM.createRoot(document.getElementById("root"));

root.render(
    <React.StrictMode>
        <BrowserRouter>
            <Provider store={store}>
                <div className="flex h-full min-h-0 w-full min-w-0 flex-col overflow-hidden">
                    <App />
                </div>
            </Provider>
        </BrowserRouter>
    </React.StrictMode>
);

reportWebVitals();
