import React from 'react';

const Header: React.FC = () => {
  return (
    <header className="text-center p-4 md:p-6 border-b border-[#8a6c6a]/50">
      <h1 className="text-5xl md:text-6xl font-bold text-[#6a3825] tracking-wider">
        Strider's Saga
      </h1>
      <p className="text-[#8a6c6a] mt-2 text-xl">A Middle-earth Adventure</p>
    </header>
  );
};

export default Header;