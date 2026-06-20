import React from 'react';
import { Bot, CheckCheck } from 'lucide-react';

const ChatMessage = ({ message, isUser }) => {
  const timeString = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  // Function to render text with newlines as <br>
  const renderMessage = (text) => {
    if (typeof text !== 'string') return text;
    return text.split('\n').map((line, i) => (
      <React.Fragment key={i}>
        {line}
        <br />
      </React.Fragment>
    ));
  };

  return (
    <div className={`message-wrapper ${isUser ? 'user' : 'bot'}`}>
      {!isUser && (
        <div className="message-avatar">
          <Bot size={20} className="text-accent" />
        </div>
      )}
      
      <div className="message-content">
        <div className="message-bubble">
          {renderMessage(message)}
        </div>
        <div className="message-time">
          {timeString} {isUser && <CheckCheck size={14} className="read-receipt" />}
        </div>
      </div>
    </div>
  );
};

export default ChatMessage;
