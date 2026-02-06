
import React, { useState } from 'react';

interface LoginProps {
  onLogin: (pin: string) => void;
}

const Login: React.FC<LoginProps> = ({ onLogin }) => {
  const [pin, setPin] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onLogin(pin);
  };

  const handlePinClick = (digit: string) => {
    if (pin.length < 4) setPin(prev => prev + digit);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-900 p-4">
      <div className="max-w-md w-full bg-white rounded-3xl p-8 shadow-2xl">
        <div className="text-center mb-8">
          <div className="bg-indigo-600 w-16 h-16 rounded-2xl mx-auto flex items-center justify-center mb-4">
            <span className="text-white text-3xl font-bold">A</span>
          </div>
          <h1 className="text-2xl font-bold text-slate-900">Hotel Ansyariah</h1>
          <p className="text-slate-500">Masukkan PIN Karyawan</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-8">
          <div className="flex justify-center gap-4">
            {[...Array(4)].map((_, i) => (
              <div 
                key={i} 
                className={`w-12 h-12 border-2 rounded-xl flex items-center justify-center text-2xl font-bold transition-all ${
                  pin.length > i ? 'border-indigo-600 bg-indigo-50 text-indigo-600' : 'border-slate-200'
                }`}
              >
                {pin[i] ? '•' : ''}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-3 gap-4">
            {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map(num => (
              <button
                key={num}
                type="button"
                onClick={() => handlePinClick(num)}
                className="h-16 rounded-2xl bg-slate-50 hover:bg-indigo-50 text-xl font-semibold text-slate-700 hover:text-indigo-600 transition-colors"
              >
                {num}
              </button>
            ))}
            <button
              type="button"
              onClick={() => setPin('')}
              className="h-16 rounded-2xl bg-red-50 text-red-600 font-semibold hover:bg-red-100 transition-colors"
            >
              Hapus
            </button>
            <button
              type="button"
              onClick={() => handlePinClick('0')}
              className="h-16 rounded-2xl bg-slate-50 hover:bg-indigo-50 text-xl font-semibold text-slate-700 hover:text-indigo-600 transition-colors"
            >
              0
            </button>
            <button
              type="submit"
              className="h-16 rounded-2xl bg-indigo-600 text-white font-semibold hover:bg-indigo-700 transition-colors shadow-lg"
            >
              Masuk
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Login;
