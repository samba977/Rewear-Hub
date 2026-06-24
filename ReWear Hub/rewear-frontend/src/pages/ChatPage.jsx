import React, { useState, useEffect, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import '../styles/ChatPage.css';
import io from 'socket.io-client';

const socket = io('http://localhost:8080');

const ChatPage = () => {
  const { auth } = useAuth();
  const [searchParams] = useSearchParams();
  const [chats, setChats] = useState([]);
  const [selectedChat, setSelectedChat] = useState(null);
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const [productInfo, setProductInfo] = useState(null);
  const chatBoxRef = useRef(null);

  const productId = searchParams.get('product');
  const to = searchParams.get('to');

  const scrollToBottom = () => {
    setTimeout(() => {
      chatBoxRef.current?.scrollTo({ top: chatBoxRef.current.scrollHeight, behavior: 'smooth' });
    }, 100);
  };

  const sendMessage = async () => {
    if (!text.trim()) return;

    const payload = {
      sender: auth.user._id,
      receiver: selectedChat.companion._id,
      content: { text },
      product: productInfo?._id || productId || null,
    };

    try {
      const { data } = await axios.post('http://localhost:8080/api/v1/chat/send', payload, {
        headers: { Authorization: `Bearer ${auth.token}` },
      });

      setMessages((prev) => [...prev, data.data]);
      setText('');
      setProductInfo(null);
      scrollToBottom();
      socket.emit('sendMessage', data.data);
    } catch (err) {
      console.error('Failed to send message');
    }
  };

  useEffect(() => {
    if (!auth?.user?._id) return;

    const fetchChats = async () => {
      try {
        const { data } = await axios.get(`http://localhost:8080/api/v1/chat/${auth.user._id}`, {
          headers: { Authorization: `Bearer ${auth.token}` },
        });

        const map = new Map();
        const filtered = data.filter((chat) => {
          const key = chat.companion._id;
          if (map.has(key)) return false;
          map.set(key, true);
          return true;
        });

        setChats(filtered);
      } catch (err) {
        console.error('Failed to fetch chats');
      }
    };

    const fetchProduct = async () => {
      if (productId) {
        try {
          const { data } = await axios.get(`http://localhost:8080/api/v1/products/${productId}`);
          setProductInfo(data);
        } catch (err) {
          console.error('Failed to fetch product');
        }
      }
    };

    const fetchCompanion = async () => {
      try {
        const { data } = await axios.get(`http://localhost:8080/api/v1/users/${to}`, {
          headers: { Authorization: `Bearer ${auth.token}` },
        });
        const chat = { companion: data };
        setSelectedChat(chat);
        fetchMessages(chat);
      } catch (err) {
        console.error('Failed to fetch companion user info');
      }
    };

    const fetchMessages = async (chat) => {
      try {
        const url = `http://localhost:8080/api/v1/chat/${auth.user._id}/${chat.companion._id}`;
        const { data } = await axios.get(url, {
          headers: { Authorization: `Bearer ${auth.token}` },
        });
        setMessages(data);
        scrollToBottom();
      } catch (err) {
        console.error('Failed to fetch messages');
      }
    };

    if (to) fetchCompanion();
    fetchChats();
    fetchProduct();
  }, [auth, to, productId]);

  useEffect(() => {
    if (!auth?.user?._id || !selectedChat) return;

    socket.on('receiveMessage', (msg) => {
      if (
        msg.sender === selectedChat.companion._id &&
        msg.receiver === auth.user._id
      ) {
        setMessages((prev) => [...prev, msg]);
        scrollToBottom();
      }
    });

    return () => socket.off('receiveMessage');
  }, [selectedChat, auth?.user?._id]);

  const renderProduct = (product) => (
    <div className="msg-product-card">
      <img src={product.photos?.[0] || '/placeholder.png'} alt="product" className="msg-product-img" />
      <div className="msg-product-info">
        <h4>{product.title}</h4>
        <p className="price">Rs. {product.price}</p>
      </div>
    </div>
  );

  const fetchMessages = async (chat) => {
    try {
      const url = `http://localhost:8080/api/v1/chat/${auth.user._id}/${chat.companion._id}`;
      const { data } = await axios.get(url, {
        headers: { Authorization: `Bearer ${auth.token}` },
      });
      setMessages(data);
      scrollToBottom();
    } catch (err) {
      console.error('Failed to fetch messages');
    }
  };

  const deleteChat = async (companionId, fullName) => {
    const confirmDelete = window.confirm(`Do you want to remove this chat with ${fullName}?`);
    if (!confirmDelete) return;

    try {
      await axios.delete(`http://localhost:8080/api/v1/chat/${auth.user._id}/${companionId}`, {
        headers: { Authorization: `Bearer ${auth.token}` },
      });
      setChats(prev => prev.filter(c => c.companion._id !== companionId));
      if (selectedChat?.companion._id === companionId) {
        setSelectedChat(null);
        setMessages([]);
      }
    } catch (err) {
      console.error('Failed to delete chat');
    }
  };

  return (
    <div className="chat-page">
      <div className="chat-sidebar">
        <h3>Your Conversations</h3>
        {chats.map((chat, idx) => (
          <div
            key={idx}
            className={`chat-user-row ${selectedChat?.companion?._id === chat.companion._id ? 'active' : ''}`}
          >
            <div
              className="chat-user"
              onClick={() => {
                setSelectedChat(chat);
                fetchMessages(chat);
                setProductInfo(null);
              }}
            >
              {chat.companion?.avatar ? (
                <img src={chat.companion.avatar} alt="avatar" className="avatar-img" />
              ) : (
                <div className="avatar-circle">
                  {chat.companion?.fullName?.[0]?.toUpperCase() || 'U'}
                </div>
              )}
              <div className="chat-details">
                <div className="chat-name">{chat.companion.fullName}</div>
                {chat.product && (
                  <div className="chat-product-title">
                    📦 {chat.product?.title} - Rs. {chat.product?.price}
                  </div>
                )}
              </div>
            </div>
            <button
              className="delete-chat-btn"
              onClick={(e) => {
                e.stopPropagation();
                deleteChat(chat.companion._id, chat.companion.fullName);
              }}
            >
              🗑
            </button>
          </div>
        ))}
      </div>

      <div className="chat-main">
        {selectedChat && (
          <div className="chat-header">
            {selectedChat.companion?.avatar ? (
              <img src={selectedChat.companion.avatar} alt="avatar" className="avatar-img big" />
            ) : (
              <div className="avatar-circle big">
                {selectedChat.companion?.fullName?.[0]?.toUpperCase() || 'U'}
              </div>
            )}
            <div className="chat-header-info">
              <h3>{selectedChat.companion.fullName}</h3>
            </div>
          </div>
        )}

        <div className="chat-box" ref={chatBoxRef}>
          {messages.map((msg, idx) => (
            <div
              key={idx}
              className={`message ${
                msg.sender === auth.user._id || msg.sender?._id === auth.user._id
                  ? 'sent'
                  : 'received'
              }`}
            >
              {msg.product && renderProduct(msg.product)}
              <div className="msg-bubble">{msg.content.text}</div>
            </div>
          ))}
        </div>

        {selectedChat && (
          <div className="chat-input">
            {productInfo && (
              <div className="attached-product-preview">
                <img src={productInfo.photos?.[0] || '/placeholder.png'} alt="product" />
                <div className="info">
                  <h4>{productInfo.title}</h4>
                  <span>Rs. {productInfo.price}</span>
                </div>
                <button onClick={() => setProductInfo(null)}>Remove</button>
              </div>
            )}
            <input
              type="text"
              placeholder="Type your message..."
              value={text}
              onChange={(e) => setText(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
            />
            <button onClick={sendMessage}>Send</button>
          </div>
        )}
      </div>
    </div>
  );
};

export default ChatPage;
