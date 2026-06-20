import React, { useState, useRef, useEffect } from 'react';
import axios from 'axios';
import ChatMessage from './components/ChatMessage';
import Sidebar from './components/Sidebar';
import ThreeBackground from './components/ThreeBackground';
import { 
  Volume2, MoreHorizontal, Search, RotateCcw, Truck, FileText, 
  Send, Paperclip, Sparkles, Mic, Package, Settings, 
  CheckCircle, Clock, ChevronDown, ChevronUp, Bell, User, Mail
} from 'lucide-react';

function App() {
  const [activeTab, setActiveTab] = useState('chat');
  const [messages, setMessages] = useState([
    { role: 'assistant', content: "👋 Hello! I'm your AI Support Assistant.\nHow can I help you today?" }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const messagesEndRef = useRef(null);
  const mediaRecorder = useRef(null);
  const audioChunks = useRef([]);

  // Accordion state for Policies
  const [openPolicy, setOpenPolicy] = useState(0);
  
  // Settings state
  const [settings, setSettings] = useState({
    notifications: true,
    sms: false,
    marketing: true
  });

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading, activeTab]);

  const handleSend = async (e, textOverride = null) => {
    if (e) e.preventDefault();
    const userText = textOverride !== null ? textOverride : input.trim();
    if (!userText) return;

    const newMessages = [...messages, { role: 'user', content: userText }];
    setMessages(newMessages);
    setInput('');
    setIsLoading(true);

    try {
      const response = await axios.post('http://localhost:8000/api/chatbot/', {
        question: userText
      });
      setMessages([...newMessages, { role: 'assistant', content: response.data.answer }]);
    } catch (error) {
      console.error("Error communicating with AI:", error);
      setMessages([...newMessages, { role: 'assistant', content: "Sorry, I'm having trouble connecting to the support server." }]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleQuickAction = (actionText) => {
    handleSend(null, actionText);
  };

  const toggleRecording = async () => {
    if (isRecording) {
      if (mediaRecorder.current && mediaRecorder.current.state !== 'inactive') {
        mediaRecorder.current.stop();
      }
      setIsRecording(false);
    } else {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        mediaRecorder.current = new MediaRecorder(stream);
        audioChunks.current = [];
        mediaRecorder.current.ondataavailable = (e) => { if (e.data.size > 0) audioChunks.current.push(e.data); };
        mediaRecorder.current.onstop = async () => {
          const audioBlob = new Blob(audioChunks.current, { type: 'audio/webm' });
          stream.getTracks().forEach(track => track.stop());
          if (audioChunks.current.length > 0) await handleAudioTranscription(audioBlob);
        };
        mediaRecorder.current.start();
        setIsRecording(true);
      } catch (err) {
        alert("Please allow microphone access to use voice chat.");
      }
    }
  };

  const handleAudioTranscription = async (audioBlob) => {
    setIsLoading(true);
    try {
      if (window.puter && puter.ai) {
        const file = new File([audioBlob], "speech.webm", { type: "audio/webm" });
        const transcription = await puter.ai.speech2txt(file);
        if (transcription && transcription.text) await handleSend(null, transcription.text);
        else setIsLoading(false);
      }
    } catch (error) {
      setIsLoading(false);
      alert("Failed to transcribe audio.");
    }
  };

  const renderTabContent = () => {
    if (activeTab === 'chat') {
      return (
        <>
          <div className="chat-messages-container">
            <div className="date-divider"><span>Today</span></div>
            <div className="chat-messages">
              {messages.map((msg, index) => (
                <ChatMessage key={index} message={msg.content} isUser={msg.role === 'user'} />
              ))}
              {isLoading && (
                <div className="message-wrapper bot">
                  <div className="message-content">
                    <div className="message-bubble typing-indicator">
                      <div className="dot"></div><div className="dot"></div><div className="dot"></div>
                    </div>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>
          </div>
          <div className="chat-bottom-area">
            <div className="quick-actions">
              <button className="quick-action-btn" onClick={() => handleQuickAction("Track an order")}><Search size={16} /> Track an order</button>
              <button className="quick-action-btn" onClick={() => handleQuickAction("Return an item")}><RotateCcw size={16} /> Return an item</button>
              <button className="quick-action-btn" onClick={() => handleQuickAction("Shipping info")}><Truck size={16} /> Shipping info</button>
              <button className="quick-action-btn" onClick={() => handleQuickAction("Store policies")}><FileText size={16} /> Store policies</button>
            </div>
            <form onSubmit={handleSend} className="chat-input-wrapper">
              <button type="button" className="attach-btn"><Paperclip size={18} /></button>
              <input type="text" className="chat-input" value={input} onChange={(e) => setInput(e.target.value)} placeholder={isRecording ? "Listening..." : "Ask a question about your order, shipping, or policies..."} disabled={isLoading || isRecording} />
              <button type="button" className={`mic-btn ${isRecording ? 'recording' : ''}`} onClick={toggleRecording} disabled={isLoading}><Mic size={18} /></button>
              <button type="submit" className="send-btn" disabled={isLoading || isRecording || !input.trim()}><Send size={18} /></button>
            </form>
            <div className="footer-note"><span>🔒 Your privacy is important to us. View our <a href="#">Privacy Policy</a>. Powered by Puter.js</span></div>
          </div>
        </>
      );
    }

    if (activeTab === 'orders') {
      const mockOrders = [
        { id: '#12345', date: 'May 12, 2026', total: '$149.99', status: 'Shipped', statusColor: 'var(--accent)' },
        { id: '#12344', date: 'May 05, 2026', total: '$89.50', status: 'Delivered', statusColor: 'var(--success)' },
        { id: '#12343', date: 'Apr 28, 2026', total: '$210.00', status: 'Processing', statusColor: '#f59e0b' }
      ];
      return (
        <div className="module-container">
          <h2 className="module-title"><Package size={24} /> Recent Orders</h2>
          <div className="table-container">
            <table className="data-table">
              <thead><tr><th>Order ID</th><th>Date</th><th>Total</th><th>Status</th><th>Action</th></tr></thead>
              <tbody>
                {mockOrders.map(order => (
                  <tr key={order.id}>
                    <td className="font-semibold">{order.id}</td><td>{order.date}</td><td>{order.total}</td>
                    <td><span className="badge" style={{ backgroundColor: `${order.statusColor}20`, color: order.statusColor }}>{order.status}</span></td>
                    <td><button className="action-btn" onClick={() => setActiveTab('shipping')}>Track</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      );
    }

    if (activeTab === 'returns') {
      return (
        <div className="module-container">
          <h2 className="module-title"><RotateCcw size={24} /> Returns Center</h2>
          <div className="grid-2col">
            <div className="card">
              <h3>Initiate a Return</h3>
              <p className="text-secondary mb-4">Enter your order details to start a return process.</p>
              <div className="form-group">
                <label>Order ID</label>
                <input type="text" className="form-input" placeholder="e.g. #12345" />
              </div>
              <div className="form-group">
                <label>Reason for return</label>
                <textarea className="form-input" rows="3" placeholder="Please provide details..."></textarea>
              </div>
              <button className="btn-primary w-full">Start Return</button>
            </div>
            <div className="card">
              <h3>Active Returns</h3>
              <div className="list-item">
                <div className="flex-col">
                  <span className="font-semibold">Order #12341</span>
                  <span className="text-secondary text-sm">Requested on Apr 15, 2026</span>
                </div>
                <span className="badge badge-success">Refund Issued</span>
              </div>
              <div className="list-item">
                <div className="flex-col">
                  <span className="font-semibold">Order #12330</span>
                  <span className="text-secondary text-sm">Requested on Mar 02, 2026</span>
                </div>
                <span className="badge badge-warning">Pending Inspection</span>
              </div>
            </div>
          </div>
        </div>
      );
    }

    if (activeTab === 'shipping') {
      return (
        <div className="module-container">
          <h2 className="module-title"><Truck size={24} /> Tracking Details: #12345</h2>
          <div className="card text-center mb-6">
            <h3 className="text-xl mb-2">Estimated Delivery</h3>
            <div className="text-3xl font-bold text-accent mb-2">Tomorrow, by 8:00 PM</div>
            <p className="text-secondary">Via Express Shipping (FedEx)</p>
          </div>
          <div className="timeline">
            <div className="timeline-item completed">
              <div className="timeline-icon"><CheckCircle size={16} /></div>
              <div className="timeline-content">
                <h4>Order Placed</h4><p>May 12, 2026 - 10:00 AM</p>
              </div>
            </div>
            <div className="timeline-item completed">
              <div className="timeline-icon"><CheckCircle size={16} /></div>
              <div className="timeline-content">
                <h4>Package Processed</h4><p>May 12, 2026 - 2:30 PM</p>
              </div>
            </div>
            <div className="timeline-item active">
              <div className="timeline-icon"><Truck size={16} /></div>
              <div className="timeline-content">
                <h4>In Transit</h4><p>May 13, 2026 - Current status: Left sorting facility</p>
              </div>
            </div>
            <div className="timeline-item">
              <div className="timeline-icon"><Clock size={16} /></div>
              <div className="timeline-content">
                <h4>Out for Delivery</h4><p>Pending</p>
              </div>
            </div>
          </div>
        </div>
      );
    }

    if (activeTab === 'policies') {
      const policies = [
        { title: "30-Day Return Policy", content: "You have 30 days from the date of delivery to return items for a full refund. Items must be unworn, unwashed, and in their original packaging with tags attached." },
        { title: "Shipping Rates & Delivery Estimates", content: "Standard shipping is $5.99 (3-5 business days). Expedited shipping is $12.99 (1-2 business days). Free standard shipping on orders over $100." },
        { title: "Privacy & Data Handling", content: "We do not sell your personal information. Your data is encrypted and only used to process orders and improve your shopping experience." }
      ];
      return (
        <div className="module-container">
          <h2 className="module-title"><FileText size={24} /> Store Policies</h2>
          <div className="accordion">
            {policies.map((p, i) => (
              <div key={i} className={`accordion-item ${openPolicy === i ? 'open' : ''}`}>
                <button className="accordion-header" onClick={() => setOpenPolicy(openPolicy === i ? -1 : i)}>
                  <span>{p.title}</span>
                  {openPolicy === i ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
                </button>
                <div className="accordion-body">
                  <p>{p.content}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      );
    }

    if (activeTab === 'settings') {
      const toggleSetting = (key) => setSettings(prev => ({ ...prev, [key]: !prev[key] }));
      return (
        <div className="module-container">
          <h2 className="module-title"><Settings size={24} /> Settings</h2>
          <div className="grid-2col">
            <div className="card">
              <h3 className="mb-4">Account Information</h3>
              <div className="flex items-center gap-4 mb-6">
                <div className="avatar-large"><User size={32} /></div>
                <div>
                  <div className="font-semibold text-lg">Jane Doe</div>
                  <div className="text-secondary">jane.doe@example.com</div>
                </div>
              </div>
              <button className="btn-secondary w-full">Edit Profile</button>
            </div>
            <div className="card">
              <h3 className="mb-4">Preferences</h3>
              <div className="toggle-row">
                <div className="flex items-center gap-3"><Bell size={20} className="text-accent" /> <span>Email Notifications</span></div>
                <div className={`toggle-switch ${settings.notifications ? 'active' : ''}`} onClick={() => toggleSetting('notifications')}><div className="toggle-knob"></div></div>
              </div>
              <div className="toggle-row">
                <div className="flex items-center gap-3"><MessageSquare size={20} className="text-accent" /> <span>SMS Tracking Updates</span></div>
                <div className={`toggle-switch ${settings.sms ? 'active' : ''}`} onClick={() => toggleSetting('sms')}><div className="toggle-knob"></div></div>
              </div>
              <div className="toggle-row border-none">
                <div className="flex items-center gap-3"><Mail size={20} className="text-accent" /> <span>Marketing Emails</span></div>
                <div className={`toggle-switch ${settings.marketing ? 'active' : ''}`} onClick={() => toggleSetting('marketing')}><div className="toggle-knob"></div></div>
              </div>
            </div>
          </div>
        </div>
      );
    }

    return null;
  };

  return (
    <div className="app-layout">
      <ThreeBackground />
      <div className="glass-container">
        <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />
        <main className="chat-area">
          <header className="chat-header">
            <div className="header-left">
              <div className="header-icon"><Sparkles size={20} className="text-accent" /></div>
              <div className="header-title-container">
                <h1>AI Support Desk</h1>
                <p>Ask anything about orders, shipping, returns, and store policies.</p>
              </div>
            </div>
            <div className="header-actions">
              <div className="status-indicator"><span className="status-dot"></span> AI Online</div>
              <button className="icon-btn"><Volume2 size={18} /></button>
              <button className="icon-btn"><MoreHorizontal size={18} /></button>
            </div>
          </header>
          {renderTabContent()}
        </main>
      </div>
    </div>
  );
}

export default App;
