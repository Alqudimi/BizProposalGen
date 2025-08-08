import React from 'react';
import { Users, Crown, Wifi, Circle } from 'lucide-react';

interface User {
  id: number;
  username: string;
  displayName: string;
  avatarColor: string;
  isOnline: boolean;
}

interface UsersListProps {
  users: User[];
  currentUser: User;
}

function UsersList({ users, currentUser }: UsersListProps) {
  const onlineUsers = users.filter(user => user.isOnline);
  const offlineUsers = users.filter(user => !user.isOnline);

  const UserItem = ({ user }: { user: User }) => {
    const isCurrentUser = user.username === currentUser.username;

    return (
      <div
        className={`flex items-center space-x-3 rtl:space-x-reverse p-3 rounded-lg transition-all duration-300 hover:bg-[var(--bg-secondary)] ${
          isCurrentUser ? 'bg-[var(--bg-secondary)] border border-[var(--primary-color)]' : ''
        }`}
        data-testid={`user-${user.username}`}
      >
        {/* Avatar */}
        <div className="relative">
          <div
            className="w-10 h-10 rounded-full flex items-center justify-center text-white text-sm font-bold shadow-lg"
            style={{ backgroundColor: user.avatarColor }}
          >
            {user.displayName.charAt(0).toUpperCase()}
          </div>
          
          {/* Online/Offline Status */}
          <div
            className={`absolute -bottom-1 -right-1 w-4 h-4 rounded-full border-2 border-[var(--bg-primary)] ${
              user.isOnline ? 'bg-green-500' : 'bg-gray-500'
            }`}
          />
          
          {/* Current User Crown */}
          {isCurrentUser && (
            <div className="absolute -top-1 -right-1">
              <Crown className="w-4 h-4 text-yellow-500" />
            </div>
          )}
        </div>

        {/* User Info */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center space-x-2 rtl:space-x-reverse">
            <h3 className="text-sm font-medium text-[var(--text-primary)] truncate">
              {user.displayName}
              {isCurrentUser && (
                <span className="text-xs text-[var(--text-muted)] mr-1">(أنت)</span>
              )}
            </h3>
          </div>
          
          <div className="flex items-center space-x-1 rtl:space-x-reverse mt-1">
            <Circle 
              className={`w-3 h-3 ${
                user.isOnline ? 'text-green-500 fill-current' : 'text-gray-500'
              }`}
            />
            <span className="text-xs text-[var(--text-muted)]">
              {user.isOnline ? 'متصل' : 'غير متصل'}
            </span>
          </div>
          
          {user.username !== user.displayName && (
            <div className="text-xs text-[var(--text-muted)] mt-1">
              @{user.username}
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="p-4 border-b border-[var(--border-color)]">
        <div className="flex items-center space-x-2 rtl:space-x-reverse">
          <Users className="w-5 h-5 text-[var(--primary-color)]" />
          <h2 className="text-lg font-semibold text-[var(--text-primary)]">
            المستخدمون
          </h2>
          <span className="bg-[var(--primary-color)] text-white text-xs px-2 py-1 rounded-full">
            {users.length}
          </span>
        </div>
      </div>

      {/* Users List */}
      <div className="flex-1 overflow-y-auto p-4 space-y-2">
        {/* Online Users */}
        {onlineUsers.length > 0 && (
          <div className="mb-6">
            <div className="flex items-center space-x-2 rtl:space-x-reverse mb-3">
              <Wifi className="w-4 h-4 text-green-500" />
              <h3 className="text-sm font-medium text-[var(--text-secondary)]">
                متصل ({onlineUsers.length})
              </h3>
            </div>
            
            <div className="space-y-2">
              {onlineUsers.map((user) => (
                <UserItem key={user.id} user={user} />
              ))}
            </div>
          </div>
        )}

        {/* Offline Users */}
        {offlineUsers.length > 0 && (
          <div>
            <div className="flex items-center space-x-2 rtl:space-x-reverse mb-3">
              <Circle className="w-4 h-4 text-gray-500" />
              <h3 className="text-sm font-medium text-[var(--text-secondary)]">
                غير متصل ({offlineUsers.length})
              </h3>
            </div>
            
            <div className="space-y-2 opacity-60">
              {offlineUsers.map((user) => (
                <UserItem key={user.id} user={user} />
              ))}
            </div>
          </div>
        )}

        {/* Empty State */}
        {users.length === 0 && (
          <div className="text-center py-8">
            <Users className="w-12 h-12 text-[var(--text-muted)] mx-auto mb-3" />
            <p className="text-[var(--text-muted)]">لا يوجد مستخدمون حالياً</p>
          </div>
        )}
      </div>

      {/* Footer Stats */}
      <div className="p-4 border-t border-[var(--border-color)] bg-[var(--bg-secondary)]">
        <div className="text-center">
          <div className="text-xs text-[var(--text-muted)]">
            إجمالي المستخدمين: {users.length}
          </div>
          <div className="text-xs text-green-500 mt-1">
            متصل الآن: {onlineUsers.length}
          </div>
        </div>
      </div>
    </div>
  );
}

export default UsersList;