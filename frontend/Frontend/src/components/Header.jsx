import React from 'react';

const Header = () => {
  return (
    <header className="header">
      <div className="header-container">
        <div className="logo">
          <h1>AI Notes App</h1>
        </div>
        <nav className="nav">
          <button className="nav-btn">Profile</button>
          <button className="nav-btn">Logout</button>
        </nav>
      </div>
    </header>
  );
};

export default Header;
