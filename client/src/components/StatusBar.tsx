import React from 'react';
import { Wifi, WifiOff, Users, Activity } from 'lucide-react';

interface StatusBarProps {
  isConnected: boolean;
  onlineUsers: number;
}

function StatusBar({ isConnected, onlineUsers }: StatusBarProps) {
  return (
    <div className="flex items-center space-x-4 rtl:space-x-reverse">
      {/* Connection Status */}
      <div className="flex items-center space-x-1 rtl:space-x-reverse">
        {isConnected ? (
          <>
            <Wifi className="w-4 h-4 text-green-500" />
            <span className="text-sm text-green-500">متصل</span>
          </>
        ) : (
          <>
            <WifiOff className="w-4 h-4 text-red-500 animate-pulse" />
            <span className="text-sm text-red-500">غير متصل</span>
          </>
        )}
      </div>

      {/* Online Users Count */}
      <div className="flex items-center space-x-1 rtl:space-x-reverse">
        <Users className="w-4 h-4 text-[var(--text-secondary)]" />
        <span className="text-sm text-[var(--text-secondary)]">
          {onlineUsers} متصل
        </span>
      </div>

      {/* Activity Indicator */}
      <div className="flex items-center space-x-1 rtl:space-x-reverse">
        <Activity className="w-4 h-4 text-[var(--primary-color)] animate-pulse" />
        <span className="text-sm text-[var(--text-secondary)]">نشط</span>
      </div>
    </div>
  );
}

export default StatusBar;