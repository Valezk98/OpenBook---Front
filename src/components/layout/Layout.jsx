import { Outlet } from "react-router";
import Navbar from "./Nav.jsx";
import Footer from "./Footer.jsx";
import ServiceBanner from "./ServiceBanner.jsx";
import { ToastContainer } from "react-toastify";

export default function Layout() {
    return (
        <>
            <ServiceBanner />
            <Navbar />
            <Outlet />
            <Footer />

            <ToastContainer
                position="bottom-right"
                autoClose={3000}
                theme="light"
                newestOnTop
            />
        </>
    );
}