import React from 'react';
import { BeakerIcon } from '@heroicons/react/24/outline';

const Footer = () => {
  return (
    <footer className="bg-white/5 backdrop-blur-xl border-t border-white/20 mt-auto">
      <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row justify-between items-center">
          <div className="flex items-center space-x-3 mb-4 md:mb-0">
            <div className="w-8 h-8 bg-gradient-to-r from-pink-500 to-violet-500 rounded-lg flex items-center justify-center">
              <BeakerIcon className="w-5 h-5 text-white" />
            </div>
            <span className="text-gray-300 font-medium">LifeFlow Blood Management</span>
          </div>
          <div className="text-gray-400 text-sm">
            Saving lives, one drop at a time
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer; 