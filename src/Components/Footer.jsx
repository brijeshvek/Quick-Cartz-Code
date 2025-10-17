import React from "react";

function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="bg-gray-900 text-white py-5 px-6 mt-10">
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-8 py-5">
        {/* Company Info */}
        <div>
          <h2 className="text-lg font-semibold mb-4">ShopSmart</h2>
          <p className="text-sm text-gray-400">
            Your one-stop shop for electronics, fashion, groceries, and more. We
            deliver happiness to your doorstep.
          </p>
        </div>

        {/* Quick Links */}
        <div>
          <h3 className="text-md font-semibold mb-4 ms-4">Quick Links</h3>
          <ul className="space-y-2 text-sm  ">
            <li>
              <a
                href="#"
                className=" text-white"
                style={{ textDecoration: "none" }}
              >
                Home
              </a>
            </li>
            <li>
              <a
                href="#"
                className=" text-white"
                style={{ textDecoration: "none" }}
              >
                Shop
              </a>
            </li>
            <li>
              <a
                href="#"
                className=" text-white"
                style={{ textDecoration: "none" }}
              >
                Contact
              </a>
            </li>
            <li>
              <a
                href="#"
                className=" text-white"
                style={{ textDecoration: "none" }}
              >
                About Us
              </a>
            </li>
          </ul>
        </div>

        {/* Help */}
        <div>
          <h3 className="text-md font-semibold mb-4 ms-4">Help</h3>
          <ul className="space-y-2 text-sm text-gray-300">
            <li>
              <a
                href="#"
                className=" text-white"
                style={{ textDecoration: "none" }}
              >
                FAQs
              </a>
            </li>
            <li>
              <a
                href="#"
                className=" text-white"
                style={{ textDecoration: "none" }}
              >
                Returns
              </a>
            </li>
            <li>
              <a
                href="#"
                className=" text-white"
                style={{ textDecoration: "none" }}
              >
                Shipping
              </a>
            </li>
            <li>
              <a
                href="#"
                className=" text-white"
                style={{ textDecoration: "none" }}
              >
                Track Order
              </a>
            </li>
          </ul>
        </div>

        {/* Social */}
        <div>
          <h3 className="text-md font-semibold mb-4">Follow Us</h3>
          <div className="flex space-x-4 text-xl">
            <a
              href="#"
              className="hover:text-blue-400 mx-2"
              style={{ textDecoration: "none" }}
            >
              <img src="https://img.icons8.com/?size=25&id=6Fsj3rv2DCmG&format=png&color=FFFFFF" alt="" />
            </a>
            <a
              href="#"
              className="hover:text-blue-500 mx-2"
              style={{ textDecoration: "none" }}
            >
              <img src="https://img.icons8.com/?size=25&id=32292&format=png&color=FFFFFF" alt="" />
            </a>
            <a
              href="#"
              className="hover:text-pink-500 mx-2"
              style={{ textDecoration: "none" }}
            >
              <img src="https://img.icons8.com/?size=25&id=118468&format=png&color=FFFFFF" alt="" />
            </a>
            <a
              href="#"
              className="hover:text-blue-300 mx-2"
              style={{ textDecoration: "none" }}
            >
              <img src="https://img.icons8.com/?size=25&id=TCnKnYZFoOzM&format=png&color=FFFFFF" alt="" />
            </a>
          </div>
        </div>
      </div>

      {/* Footer Bottom */}
      <div className="mt-10 border-t border-gray-700 pt-4 text-center text-sm text-gray-400">
        © {year} ShopSmart. All rights reserved.
      </div>
    </footer>
  );
}

export default Footer;
