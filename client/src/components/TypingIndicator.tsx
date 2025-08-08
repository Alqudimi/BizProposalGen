import React, { useEffect, useState } from 'react';

interface TypingIndicatorProps {
  typingUsers: string[];
  currentUser: string | null;
}

export const TypingIndicator = ({ typingUsers, currentUser }: TypingIndicatorProps) => {
  const [animationClass, setAnimationClass] = useState('');
  
  // فلترة المستخدمين النشطين (عدم إدراج المستخدم الحالي)
  const activeTypingUsers = typingUsers.filter(user => user !== currentUser);
  
  useEffect(() => {
    if (activeTypingUsers.length > 0) {
      setAnimationClass('slide-in-bottom');
    } else {
      setAnimationClass('');
    }
  }, [activeTypingUsers.length]);

  if (activeTypingUsers.length === 0) {
    return null;
  }

  const getTypingText = () => {
    const count = activeTypingUsers.length;
    
    if (count === 1) {
      return `${activeTypingUsers[0]} يكتب...`;
    } else if (count === 2) {
      return `${activeTypingUsers[0]} و ${activeTypingUsers[1]} يكتبان...`;
    } else if (count <= 3) {
      return `${activeTypingUsers.slice(0, -1).join('، ')} و ${activeTypingUsers[activeTypingUsers.length - 1]} يكتبون...`;
    } else {
      return `${count} أشخاص يكتبون...`;
    }
  };

  return (
    <div className={`flex items-center gap-3 p-3 mb-2 glass-effect rounded-xl ${animationClass}`}
         data-testid="typing-indicator">
      
      {/* أفاتار للمستخدم الأول الذي يكتب */}
      <div className="flex -space-x-2">
        {activeTypingUsers.slice(0, 3).map((user, index) => (
          <div
            key={user}
            className="w-6 h-6 rounded-full gradient-primary flex items-center justify-center text-white text-xs font-bold border-2 border-bg-primary"
            style={{ 
              zIndex: 10 - index,
              transform: `translateX(${index * -8}px)` 
            }}
          >
            {user.charAt(0).toUpperCase()}
          </div>
        ))}
      </div>

      {/* نص المؤشر */}
      <div className="flex items-center gap-2 text-text-secondary text-sm">
        <span className="typing-effect">{getTypingText()}</span>
        
        {/* نقاط الكتابة المتحركة */}
        <div className="flex gap-1">
          <div className="w-1.5 h-1.5 bg-primary-color rounded-full animate-bounce"></div>
          <div className="w-1.5 h-1.5 bg-primary-color rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
          <div className="w-1.5 h-1.5 bg-primary-color rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
        </div>
      </div>

      {/* تأثير موجي في الخلفية */}
      <div className="absolute inset-0 rounded-xl overflow-hidden pointer-events-none opacity-20">
        <div className="absolute inset-0 bg-gradient-to-r from-primary-color/10 via-secondary-color/10 to-primary-color/10 animate-pulse"></div>
      </div>
    </div>
  );
};