import React from "react";
import { Link } from "react-router-dom";
function Phonemanubar() {
  return (
    <section
      className="block md:hidden bg-black fixed bottom-0 left-0 w-full sm
    :w-full z-50"
    >
      <header>
        <nav className="flex justify-around items-center py-2">
          <div className="flex flex-col items-center">
            <Link to="/home" className="text-white text-xs">
            <img
              src="https://img.icons8.com/?size=30&id=2797&format=png&color=FFFFFF"
              alt="Home Menu"
              className="w-6 h-6"
            />
              Home
            </Link>
          </div>
          <div className="flex flex-col items-center">
            <Link to="/user" className="text-white text-xs">
            <img
              src="https://img.icons8.com/?size=30&id=99268&format=png&color=FFFFFF"
              alt="You"
              className="w-6 h-6"
            />
            You</Link>
          </div>
          <div className="flex flex-col items-center">
            <Link to="/cart" className="text-white text-xs">
            <img
              src="https://img.icons8.com/?size=30&id=QVQY51sDgy1I&format=png&color=FFFFFF"
              alt="Cart"
              className="w-6 h-6"
            />
            Cart</Link>
          </div>
          <div className="flex flex-col items-center">
            <Link to="/manu" className="text-white text-xs">
            <img
              src="https://img.icons8.com/?size=30&id=dMz54mFbVirR&format=png&color=FFFFFF"
              alt="Menu"
              className="w-6 h-6"
            />
            Menu</Link>
          </div>
        </nav>
      </header>
    </section>
  );
}

export default Phonemanubar;
