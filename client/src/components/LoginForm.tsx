import React, { useState } from 'react';
import { MessageCircle, User, Palette, Sparkles } from 'lucide-react';

interface User {
  id: number;
  username: string;
  displayName: string;
  avatarColor: string;
  isOnline: boolean;
}

interface LoginFormProps {
  onLogin: (user: User) => void;
}

const avatarColors = [
  '#667eea', '#f093fb', '#4facfe', '#43e97b', '#fa709a',
  '#ffecd2', '#fcb69f', '#a8edea', '#fed6e3', '#d299c2'
];

function LoginForm({ onLogin }: LoginFormProps) {
  const [username, setUsername] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [selectedColor, setSelectedColor] = useState(avatarColors[0]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!username.trim()) {
      setError('يرجى إدخال اسم المستخدم');
      return;
    }

    setIsLoading(true);
    setError('');

    try {
      const response = await fetch('/api/users', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          username: username.trim(),
          displayName: displayName.trim() || username.trim(),
          avatarColor: selectedColor,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'خطأ في إنشاء المستخدم');
      }

      const user = await response.json();
      onLogin(user);
    } catch (error) {
      console.error('Login error:', error);
      setError(error instanceof Error ? error.message : 'خطأ في تسجيل الدخول');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-gradient-to-br from-[var(--primary-color)] to-[var(--secondary-color)] mb-6 shadow-[var(--glow-primary)] animate-pulse">
            <MessageCircle className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-[var(--text-primary)] mb-2">
            مرحباً بك في الدردشة العربية
          </h1>
          <p className="text-[var(--text-secondary)]">
            انضم إلى المحادثة واستمتع بتجربة دردشة عصرية
          </p>
        </div>

        {/* Login Form */}
        <div className="bg-[var(--bg-glass)] backdrop-blur-lg rounded-2xl border border-[var(--border-color)] p-8 shadow-[var(--shadow-heavy)]">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Username */}
            <div>
              <label className="block text-sm font-medium text-[var(--text-primary)] mb-2">
                <User className="inline w-4 h-4 mr-2" />
                اسم المستخدم
              </label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full px-4 py-3 bg-[var(--bg-secondary)] border border-[var(--border-color)] rounded-lg text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--primary-color)] focus:border-transparent transition-all duration-300"
                placeholder="أدخل اسم المستخدم"
                disabled={isLoading}
                data-testid="input-username"
              />
            </div>

            {/* Display Name */}
            <div>
              <label className="block text-sm font-medium text-[var(--text-primary)] mb-2">
                <Sparkles className="inline w-4 h-4 mr-2" />
                الاسم المعروض (اختياري)
              </label>
              <input
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                className="w-full px-4 py-3 bg-[var(--bg-secondary)] border border-[var(--border-color)] rounded-lg text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--primary-color)] focus:border-transparent transition-all duration-300"
                placeholder="الاسم الذي سيظهر للآخرين"
                disabled={isLoading}
                data-testid="input-displayname"
              />
            </div>

            {/* Avatar Color */}
            <div>
              <label className="block text-sm font-medium text-[var(--text-primary)] mb-3">
                <Palette className="inline w-4 h-4 mr-2" />
                لون الصورة الرمزية
              </label>
              <div className="grid grid-cols-5 gap-3">
                {avatarColors.map((color) => (
                  <button
                    key={color}
                    type="button"
                    onClick={() => setSelectedColor(color)}
                    className={`w-12 h-12 rounded-full border-2 transition-all duration-300 transform hover:scale-110 ${
                      selectedColor === color
                        ? 'border-white shadow-lg scale-110'
                        : 'border-transparent hover:border-[var(--border-color)]'
                    }`}
                    style={{ backgroundColor: color }}
                    disabled={isLoading}
                    data-testid={`color-${color}`}
                  />
                ))}
              </div>
            </div>

            {/* Error Message */}
            {error && (
              <div className="p-4 bg-red-500/20 border border-red-500/50 rounded-lg text-red-300 text-sm">
                {error}
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isLoading || !username.trim()}
              className="w-full bg-gradient-to-r from-[var(--primary-color)] to-[var(--secondary-color)] text-white py-3 px-6 rounded-lg font-medium transition-all duration-300 hover:shadow-[var(--glow-primary)] hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
              data-testid="button-login"
            >
              {isLoading ? (
                <div className="flex items-center justify-center">
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                  جاري تسجيل الدخول...
                </div>
              ) : (
                'دخول إلى الدردشة'
              )}
            </button>
          </form>
        </div>

        {/* Footer */}
        <div className="text-center mt-6 text-[var(--text-muted)] text-sm">
          تطبيق دردشة عربي عصري مع تأثيرات ثلاثية الأبعاد
        </div>
      </div>
    </div>
  );
}

export default LoginForm;