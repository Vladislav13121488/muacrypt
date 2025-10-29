import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Button } from './ui/button';
import { Card, CardContent } from './ui/card';
import { Badge } from './ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { ShoppingCart, Clock, CheckCircle, Shield, Truck, Phone, Star } from 'lucide-react';
import { products, bundles, testimonials, certificates } from '../mock';
const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

// Добавим лог для отладки API URL
console.log('🔧 Backend URL:', BACKEND_URL);
console.log('🔧 API URL:', API);

const HomePage = () => {
  const [cart, setCart] = useState([]);
  const [timeLeft, setTimeLeft] = useState({
    hours: 4,
    minutes: 0,
    seconds: 0
  });
  const [isOrderModalOpen, setIsOrderModalOpen] = useState(false);
  const [orderForm, setOrderForm] = useState({ name: '', phone: '', address: '' });
  const [selectedImage, setSelectedImage] = useState(null);
  const [isImageModalOpen, setIsImageModalOpen] = useState(false);
  const [consultationForm, setConsultationForm] = useState({ name: '', phone: '', comment: '' });
  const [isConsultationModalOpen, setIsConsultationModalOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isSubmittingConsultation, setIsSubmittingConsultation] = useState(false);

  // Проверка доступности API при загрузке компонента
  useEffect(() => {
    const checkAPIHealth = async () => {
      try {
        console.log('🔍 Checking API health at:', `${API}/`);
        const response = await axios.get(`${API}/`, { timeout: 5000 });
        console.log('✅ API is accessible:', response.data);
      } catch (error) {
        console.error('❌ API not accessible:', error.message);
        console.error('🌐 Current domain:', window.location.hostname);
        console.error('🔗 API URL:', API);
      }
    };
    
    checkAPIHealth();
  }, []);

  // Timer countdown
  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(prevTime => {
        if (prevTime.hours === 0 && prevTime.minutes === 0 && prevTime.seconds === 0) {
          return { hours: 4, minutes: 0, seconds: 0 }; // Reset timer
        }
        
        let newSeconds = prevTime.seconds - 1;
        let newMinutes = prevTime.minutes;
        let newHours = prevTime.hours;
        
        if (newSeconds < 0) {
          newSeconds = 59;
          newMinutes -= 1;
        }
        
        if (newMinutes < 0) {
          newMinutes = 59;
          newHours -= 1;
        }
        
        return { hours: newHours, minutes: newMinutes, seconds: newSeconds };
      });
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const addToCart = (product) => {
    // Google Ads Add to Cart Event
    if (typeof gtag !== 'undefined') {
      gtag('event', 'add_to_cart', {
        'currency': 'UAH',
        'value': product.newPrice,
        'items': [{
          'item_id': product.id,
          'item_name': product.name,
          'category': 'Ікра',
          'quantity': 1,
          'price': product.newPrice
        }]
      });
      console.log('🎯 Google Ads add_to_cart event sent:', product.name);
    }
    
    setCart(prev => {
      const existing = prev.find(item => item.id === product.id);
      if (existing) {
        return prev.map(item => 
          item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prev, { ...product, quantity: 1 }];
    });
  };

  const removeFromCart = (productId) => {
    setCart(prev => prev.filter(item => item.id !== productId));
  };

  const updateQuantity = (productId, quantity) => {
    if (quantity <= 0) {
      removeFromCart(productId);
      return;
    }
    setCart(prev => prev.map(item => 
      item.id === productId ? { ...item, quantity } : item
    ));
  };

  const getTotalPrice = () => {
    return cart.reduce((sum, item) => sum + (item.newPrice * item.quantity), 0);
  };

  const handleOrder = () => {
    if (cart.length === 0) {
      alert('Ваш кошик порожній!');
      return;
    }
    setIsOrderModalOpen(true);
  };

  const openImageModal = (imageSrc, productName) => {
    // Google Ads View Item Event
    if (typeof gtag !== 'undefined') {
      const product = products.find(p => p.name === productName) || bundles.find(b => b.name === productName);
      if (product) {
        gtag('event', 'view_item', {
          'currency': 'UAH',
          'value': product.newPrice,
          'items': [{
            'item_id': product.id,
            'item_name': product.name,
            'category': 'Ікра',
            'price': product.newPrice
          }]
        });
        console.log('🎯 Google Ads view_item event sent:', productName);
      }
    }
    
    setSelectedImage({ src: imageSrc, name: productName });
    setIsImageModalOpen(true);
  };

  const closeImageModal = () => {
    setSelectedImage(null);
    setIsImageModalOpen(false);
  };

  const submitConsultation = async (e) => {
    if (e) {
      e.preventDefault(); // Предотвращаем стандартную отправку формы
    }
    
    if (isSubmittingConsultation) {
      console.log('⏳ Submission already in progress, skipping...');
      return;
    }
    
    console.log('🚀 submitConsultation called with data:', consultationForm);
    console.log('🌐 Current domain:', window.location.hostname);
    console.log('🔗 Target API URL:', `${API}/consultations`);
    
    if (!consultationForm.name || !consultationForm.phone) {
      alert('Будь ласка, заповніть всі поля!');
      return;
    }
    
    setIsSubmittingConsultation(true);
    
    try {
      const consultationData = {
        name: consultationForm.name.trim(),
        phone: consultationForm.phone.trim(),
        comment: consultationForm.comment.trim() || 'Клієнт просить консультації'
      };
      
      console.log('📤 Sending consultation data to API:', consultationData);
      
      // Проверяем доступность API перед отправкой
      const response = await axios.post(`${API}/consultations`, consultationData, {
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        timeout: 15000, // 15 секунд таймаут для медленных соединений
        withCredentials: false // Убираем credentials для избежания CORS проблем
      });
      
      console.log('✅ Consultation API response:', response);
      console.log('✅ Response status:', response.status);
      console.log('✅ Response data:', response.data);
      
      if (response.status === 200 || response.status === 201) {
        // Google Ads Lead Event
        if (typeof gtag !== 'undefined') {
          gtag('event', 'generate_lead', {
            'currency': 'UAH',
            'value': 0
          });
          
          console.log('🎯 Google Ads lead event sent for consultation');
        }
        
        alert('Заявка на консультацію відправлена! Ми зв\'яжемося з вами найближчим часом.');
        
        // Reset form
        setConsultationForm({ name: '', phone: '', comment: '' });
        console.log('🧹 Form reset completed');
      }
      
    } catch (error) {
      console.error('❌ Error submitting consultation:', error);
      console.error('❌ Error response:', error.response);
      console.error('❌ Error status:', error.response?.status);
      console.error('❌ Error data:', error.response?.data);
      
      // Fallback для различных ошибок
      if (error.code === 'ERR_NETWORK' || error.message.includes('CORS')) {
        alert(`Помилка мережі. Спробуйте:\n1. Зателефонувати: +380636278108\n2. Написати в Telegram: t.me/ikra_deluxe_bot\n3. Оновити сторінку та спробувати ще раз`);
      } else if (error.code === 'ECONNABORTED' || error.message.includes('timeout')) {
        alert('Повільне з\'єднання. Спробуйте ще раз або зателефонуйте: +380636278108');
      } else {
        alert('Помилка при відправці заявки. Зателефонуйте за номером +380636278108 або напишіть в Telegram');
      }
    } finally {
      setIsSubmittingConsultation(false);
    }
  };

  const submitOrder = async () => {
    if (!orderForm.name || !orderForm.phone || !orderForm.address) {
      alert('Будь ласка, заповніть всі поля!');
      return;
    }
    
    try {
      const orderData = {
        customer: {
          name: orderForm.name,
          phone: orderForm.phone,
          address: orderForm.address
        },
        items: cart.map(item => ({
          id: item.id,
          name: item.name,
          weight: item.weight,
          newPrice: item.newPrice,
          quantity: item.quantity
        })),
        total: getTotalPrice()
      };
      
      const response = await axios.post(`${API}/orders`, orderData);
      
      if (response.status === 200) {
        // Google Ads Purchase Event
        if (typeof gtag !== 'undefined') {
          gtag('event', 'purchase', {
            'transaction_id': response.data.id,
            'value': getTotalPrice(),
            'currency': 'UAH',
            'items': cart.map(item => ({
              'item_id': item.id,
              'item_name': item.name,
              'category': 'Ікра',
              'quantity': item.quantity,
              'price': item.newPrice
            }))
          });
          
          // Additional Google Ads conversion tracking
          gtag('event', 'conversion', {
            'send_to': 'AW-17678984685',
            'transaction_id': response.data.id,
            'value': getTotalPrice(),
            'currency': 'UAH'
          });
          
          console.log('🎯 Google Ads purchase event sent:', {
            transaction_id: response.data.id,
            value: getTotalPrice(),
            currency: 'UAH',
            items: cart.length
          });
        }
        
        alert('Замовлення успішно відправлено! Ми зв\'яжемося з вами найближчим часом.');
        
        // Reset
        setCart([]);
        setOrderForm({ name: '', phone: '', address: '' });
        setIsOrderModalOpen(false);
      }
      
    } catch (error) {
      console.error('Error submitting order:', error);
      alert('Помилка при відправці замовлення. Спробуйте ще раз або зателефонуйте за номером +380636278108');
    }
  };

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      {/* Header */}
      <header className="bg-gray-800/95 backdrop-blur-md border-b border-gray-700 sticky top-0 z-50 transition-all duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4 md:py-6">
            <div className="flex items-center gap-4 md:gap-12 flex-1 min-w-0">
              <h1 className="text-2xl md:text-3xl font-bold tracking-wider bg-gradient-to-r from-yellow-400 via-amber-500 to-yellow-600 bg-clip-text text-transparent whitespace-nowrap">
                IKRA_DELUXE
              </h1>
              <p className="text-gray-300 text-sm md:text-base animate-pulse hidden sm:block truncate">
                Найкраща ікра до вашого столу
              </p>
            </div>
            
            {/* Navigation Menu */}
            <nav className="hidden md:flex items-center space-x-8">
              <button 
                onClick={() => document.getElementById('promo').scrollIntoView({ behavior: 'smooth' })}
                className="text-yellow-400 hover:text-yellow-300 transition-colors font-medium"
              >
                Акції
              </button>
              <button 
                onClick={() => document.getElementById('bundles').scrollIntoView({ behavior: 'smooth' })}
                className="text-yellow-400 hover:text-yellow-300 transition-colors font-medium"
              >
                Набори
              </button>
              <button 
                onClick={() => document.getElementById('how-to-order').scrollIntoView({ behavior: 'smooth' })}
                className="text-yellow-400 hover:text-yellow-300 transition-colors font-medium"
              >
                Як замовити
              </button>
              <button 
                onClick={() => document.getElementById('reviews').scrollIntoView({ behavior: 'smooth' })}
                className="text-yellow-400 hover:text-yellow-300 transition-colors font-medium"
              >
                Відгуки
              </button>
              <button 
                onClick={() => document.getElementById('delivery').scrollIntoView({ behavior: 'smooth' })}
                className="text-yellow-400 hover:text-yellow-300 transition-colors font-medium"
              >
                Доставка
              </button>
            </nav>

            {/* Mobile Menu Button and Cart */}
            <div className="flex items-center gap-3">
              <button 
                className="md:hidden text-white p-2"
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              </button>
              <Dialog>
                <DialogTrigger asChild>
                  <Button variant="outline" className="relative border-gray-600 hover:border-gray-500 text-sm">
                    <ShoppingCart className="h-4 w-4 mr-2" />
                    <span className="hidden sm:inline">Корзина</span>
                    {cart.length > 0 && (
                      <Badge className="ml-2 bg-red-600 text-white">
                        {cart.reduce((sum, item) => sum + item.quantity, 0)}
                      </Badge>
                    )}
                  </Button>
                </DialogTrigger>
              <DialogContent className="bg-gray-800 border-gray-700">
                <DialogHeader>
                  <DialogTitle className="text-white">Ваша корзина</DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                  {cart.length === 0 ? (
                    <p className="text-gray-400">Корзина порожня</p>
                  ) : (
                    <>
                      {cart.map(item => (
                        <div key={item.id} className="flex justify-between items-center p-3 bg-gray-700 rounded">
                          <div>
                            <p className="font-medium text-white">{item.name}</p>
                            <p className="text-sm text-gray-400">{item.weight}</p>
                          </div>
                          <div className="flex items-center gap-3">
                            <div className="flex items-center gap-2">
                              <Button 
                                size="sm" 
                                variant="outline" 
                                className="border-gray-600"
                                onClick={() => updateQuantity(item.id, item.quantity - 1)}
                              >
                                -
                              </Button>
                              <span className="text-white">{item.quantity}</span>
                              <Button 
                                size="sm" 
                                variant="outline" 
                                className="border-gray-600"
                                onClick={() => updateQuantity(item.id, item.quantity + 1)}
                              >
                                +
                              </Button>
                            </div>
                            <p className="font-bold text-white">{item.newPrice * item.quantity} грн</p>
                          </div>
                        </div>
                      ))}
                      <div className="border-t border-gray-600 pt-4">
                        <div className="flex justify-between text-lg font-bold">
                          <span>Разом:</span>
                          <span>{getTotalPrice()} грн</span>
                        </div>
                        <Button 
                          className="w-full mt-4 bg-red-700 hover:bg-red-800"
                          onClick={handleOrder}
                        >
                          Оформити замовлення
                        </Button>
                      </div>
                    </>
                  )}
                </div>
              </DialogContent>
            </Dialog>
            </div>
          </div>
        </div>
        
        {/* Mobile Menu */}
        {isMobileMenuOpen && (
          <div className="md:hidden bg-gray-800/95 backdrop-blur-md border-t border-gray-700 absolute w-full left-0 top-full">
            <div className="px-4 py-2 space-y-2">
              <button 
                onClick={() => {
                  document.getElementById('promo').scrollIntoView({ behavior: 'smooth' });
                  setIsMobileMenuOpen(false);
                }}
                className="block w-full text-left py-2 px-3 text-yellow-400 hover:text-yellow-300 transition-colors rounded font-medium"
              >
                Акції
              </button>
              <button 
                onClick={() => {
                  document.getElementById('bundles').scrollIntoView({ behavior: 'smooth' });
                  setIsMobileMenuOpen(false);
                }}
                className="block w-full text-left py-2 px-3 text-yellow-400 hover:text-yellow-300 transition-colors rounded font-medium"
              >
                Набори
              </button>
              <button 
                onClick={() => {
                  document.getElementById('how-to-order').scrollIntoView({ behavior: 'smooth' });
                  setIsMobileMenuOpen(false);
                }}
                className="block w-full text-left py-2 px-3 text-yellow-400 hover:text-yellow-300 transition-colors rounded font-medium"
              >
                Як замовити
              </button>
              <button 
                onClick={() => {
                  document.getElementById('reviews').scrollIntoView({ behavior: 'smooth' });
                  setIsMobileMenuOpen(false);
                }}
                className="block w-full text-left py-2 px-3 text-yellow-400 hover:text-yellow-300 transition-colors rounded font-medium"
              >
                Відгуки
              </button>
              <button 
                onClick={() => {
                  document.getElementById('delivery').scrollIntoView({ behavior: 'smooth' });
                  setIsMobileMenuOpen(false);
                }}
                className="block w-full text-left py-2 px-3 text-yellow-400 hover:text-yellow-300 transition-colors rounded font-medium"
              >
                Доставка
              </button>
            </div>
          </div>
        )}
      </header>

      {/* Hero Section */}
      <section id="promo" className="relative py-20 bg-gradient-to-b from-gray-900 to-gray-800 overflow-hidden">
        {/* Background Image */}
        <div 
          className="absolute inset-0 opacity-20"
          style={{
            backgroundImage: "url('https://images.unsplash.com/photo-1677758779328-470e2dcfaa00?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NTY2NzZ8MHwxfHNlYXJjaHwxfHxwcmVtaXVtJTIwY2F2aWFyfGVufDB8fHx8MTc2MDM1MjE5MXww&ixlib=rb-4.1.0&q=85')",
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            filter: 'blur(8px) brightness(0.7)'
          }}
        />
        
        {/* Content */}
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-5xl md:text-6xl font-bold mb-6 text-white">
            Справжня ікра преміум якості
          </h2>
          
          {/* Promo Timer */}
          <div className="bg-red-900/30 backdrop-blur-sm border border-red-500/40 rounded-lg p-6 mb-8 max-w-2xl mx-auto animate-bounce-slow">
            <div className="flex items-center justify-center gap-2 mb-4">
              <Clock className="h-6 w-6 text-red-400 animate-pulse" />
              <span className="text-2xl font-bold text-red-400">Акція 1+1=3 лише цього тижня!</span>
            </div>
            
            <div className="flex justify-center gap-4 text-3xl font-mono font-bold text-white">
              <div className="bg-red-600 px-4 py-2 rounded">
                {timeLeft.hours.toString().padStart(2, '0')}
                <div className="text-xs text-red-200">годин</div>
              </div>
              <div className="self-center text-red-400">:</div>
              <div className="bg-red-600 px-4 py-2 rounded">
                {timeLeft.minutes.toString().padStart(2, '0')}
                <div className="text-xs text-red-200">хвилин</div>
              </div>
              <div className="self-center text-red-400">:</div>
              <div className="bg-red-600 px-4 py-2 rounded">
                {timeLeft.seconds.toString().padStart(2, '0')}
                <div className="text-xs text-red-200">секунд</div>
              </div>
            </div>
            
            <p className="text-red-300 mt-4 text-lg animate-pulse">
              🔥 Залишилось 4 дні
            </p>
          </div>
          
          <Button 
            size="lg" 
            className="bg-green-700 hover:bg-green-800 text-white px-8 py-4 text-xl animate-pulse"
            onClick={() => document.getElementById('products').scrollIntoView({ behavior: 'smooth' })}
          >
            Отримати набір зі знижкою
          </Button>
          
          <div className="flex justify-center items-center gap-6 mt-8 text-sm text-gray-300">
            <div className="flex items-center gap-2">
              <Truck className="h-4 w-4" />
              <span>Доставка у термоупаковці</span>
            </div>
            <div className="flex items-center gap-2">
              <Shield className="h-4 w-4" />
              <span>Без передоплати</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle className="h-4 w-4" />
              <span>Сертифікована якість</span>
            </div>
          </div>
        </div>
      </section>

      {/* Products Section */}
      <section id="products" className="py-16 bg-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-4xl font-bold text-center mb-12 text-white">Наш асортимент</h2>
          
          {/* Individual Products */}
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 mb-16">
            {products.map(product => (
              <Card key={product.id} className="bg-gray-700 border-gray-600 hover:shadow-2xl transition-all duration-300 hover:scale-105">
                <div className="aspect-w-16 aspect-h-12 cursor-pointer relative" onClick={() => openImageModal(product.image, product.name)}>
                  <img 
                    src={product.image} 
                    alt={product.name}
                    className="w-full h-48 object-cover rounded-t-lg hover:opacity-90 transition-opacity"
                  />
                  <div className="absolute inset-0 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity bg-black bg-opacity-20 rounded-t-lg pointer-events-none">
                    <div className="bg-white bg-opacity-90 rounded-full p-2">
                      <svg className="w-6 h-6 text-gray-800" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM10 7v3m0 0v3m0-3h3m-3 0H7" />
                      </svg>
                    </div>
                  </div>
                </div>
                <CardContent className="p-6">
                  <h3 className="text-xl font-bold mb-2 text-white">{product.name} ({product.weight})</h3>
                  
                  <div className="flex items-center gap-3 mb-4">
                    <span className="text-2xl font-bold text-white">{product.newPrice} грн</span>
                    <span className="text-lg text-gray-400 line-through">{product.oldPrice} грн</span>
                  </div>
                  
                  <div className="text-sm text-gray-300 space-y-1 mb-4">
                    <p><strong>Консистенція:</strong> {product.specs.consistency}</p>
                    <p><strong>Розмір:</strong> {product.specs.size}</p>
                    <p><strong>Колір:</strong> {product.specs.color}</p>
                    <p><strong>Тара:</strong> {product.specs.packaging}</p>
                  </div>
                  
                  <Button 
                    className="w-full bg-red-700 hover:bg-red-800 transition-colors duration-200"
                    onClick={() => addToCart(product)}
                  >
                    Замовити
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
          
          {/* Bundle Offers */}
          <h3 id="bundles" className="text-3xl font-bold text-center mb-8 text-white">Набори зі знижкою</h3>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {bundles.map(bundle => (
              <Card key={bundle.id} className="bg-gradient-to-br from-yellow-900/20 to-red-900/20 border-yellow-500/30 hover:shadow-2xl transition-all duration-300 hover:scale-105">
                <div className="aspect-w-16 aspect-h-12 cursor-pointer relative" onClick={() => openImageModal(bundle.image, bundle.name)}>
                  <img 
                    src={bundle.image} 
                    alt={bundle.name}
                    className="w-full h-48 object-cover rounded-t-lg hover:opacity-90 transition-opacity"
                  />
                  <div className="absolute top-4 left-4">
                    <Badge className="bg-yellow-600 text-black font-bold text-lg px-4 py-2">1+1=3</Badge>
                  </div>
                  <div className="absolute inset-0 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity bg-black bg-opacity-20 rounded-t-lg pointer-events-none">
                    <div className="bg-white bg-opacity-90 rounded-full p-2">
                      <svg className="w-6 h-6 text-gray-800" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM10 7v3m0 0v3m0-3h3m-3 0H7" />
                      </svg>
                    </div>
                  </div>
                </div>
                <CardContent className="p-6">
                  <h3 className="text-lg font-bold mb-2 text-white">{bundle.name}</h3>
                  <p className="text-yellow-400 text-sm mb-3">{bundle.weight}</p>
                  
                  <div className="flex items-center gap-3 mb-4">
                    <span className="text-2xl font-bold text-white">{bundle.newPrice} грн</span>
                    <span className="text-lg text-gray-400 line-through">{bundle.oldPrice} грн</span>
                  </div>
                  
                  <Button 
                    className="w-full bg-red-700 hover:bg-red-800 transition-colors duration-200"
                    onClick={() => addToCart(bundle)}
                  >
                    Замовити набір
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Consultation Section */}
      <section className="py-16 bg-gray-900">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="bg-gray-800 rounded-lg p-8 border border-gray-700">
            <h3 className="text-2xl font-bold mb-6 text-white">Потребує консультації?</h3>
            <p className="text-gray-300 mb-8">Наш спеціаліст проконсультує вас по товару та відповість на всі питання</p>
            
            <form onSubmit={submitConsultation} className="max-w-md mx-auto space-y-4">
              <div>
                <Input 
                  type="text"
                  value={consultationForm.name}
                  onChange={(e) => setConsultationForm(prev => ({ ...prev, name: e.target.value }))}
                  className="bg-gray-700 border-gray-600 text-white"
                  placeholder="Ваше ім'я"
                  required
                />
              </div>
              
              <div>
                <Input 
                  type="tel"
                  value={consultationForm.phone}
                  onChange={(e) => setConsultationForm(prev => ({ ...prev, phone: e.target.value }))}
                  className="bg-gray-700 border-gray-600 text-white"
                  placeholder="Номер телефону (+380...)"
                  required
                />
              </div>
              
              <div>
                <Input 
                  type="text"
                  value={consultationForm.comment}
                  onChange={(e) => setConsultationForm(prev => ({ ...prev, comment: e.target.value }))}
                  className="bg-gray-700 border-gray-600 text-white"
                  placeholder="Ваше питання або коментар (необов'язково)"
                />
              </div>
              
              <Button 
                type="submit"
                className={`w-full py-3 text-white ${isSubmittingConsultation 
                  ? 'bg-gray-600 cursor-not-allowed' 
                  : 'bg-green-700 hover:bg-green-800'}`}
                disabled={isSubmittingConsultation}
                onClick={(e) => {
                  console.log('🖱️ Button clicked - manual trigger');
                  if (e.type === 'click') {
                    e.preventDefault();
                    submitConsultation(e);
                  }
                }}
              >
                {isSubmittingConsultation ? 'Відправляємо...' : 'Відправити заявку'}
              </Button>
            </form>
          </div>
        </div>
      </section>

      {/* Why Trust Us Section */}
      <section className="py-16 bg-gray-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-4xl font-bold text-center mb-12 text-white">Чому нам довіряють понад 10 000 клієнтів</h2>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            <div className="text-center">
              <div className="bg-green-600/20 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
                <CheckCircle className="h-8 w-8 text-green-400" />
              </div>
              <h3 className="text-lg font-bold mb-2 text-white">Сертифікована ікра</h3>
              <p className="text-gray-400">з перевірених господарств</p>
            </div>
            
            <div className="text-center">
              <div className="bg-blue-600/20 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
                <Truck className="h-8 w-8 text-blue-400" />
              </div>
              <h3 className="text-lg font-bold mb-2 text-white">Завжди свіжа</h3>
              <p className="text-gray-400">завдяки охолодженій доставці</p>
            </div>
            
            <div className="text-center">
              <div className="bg-yellow-600/20 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
                <Shield className="h-8 w-8 text-yellow-400" />
              </div>
              <h3 className="text-lg font-bold mb-2 text-white">Жодних передоплат</h3>
              <p className="text-gray-400">оплата при отриманні</p>
            </div>
            
            <div className="text-center">
              <div className="bg-purple-600/20 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
                <Phone className="h-8 w-8 text-purple-400" />
              </div>
              <h3 className="text-lg font-bold mb-2 text-white">Кожне замовлення</h3>
              <p className="text-gray-400">в термоупаковці</p>
            </div>
          </div>
        </div>
      </section>

      {/* How to Order Section */}
      <section id="how-to-order" className="py-16 bg-gray-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-4xl font-bold text-center mb-12 text-white">Як замовити!</h2>
          
          <div className="grid md:grid-cols-3 gap-8">
            {/* Step 1 */}
            <div className="text-center">
              <div className="bg-gray-800 rounded-lg p-8 border border-gray-700 hover:shadow-xl transition-shadow">
                <div className="w-24 h-24 mx-auto mb-6 rounded-full bg-red-600 flex items-center justify-center">
                  <span className="text-3xl font-bold text-white">1</span>
                </div>
                <img 
                  src="https://images.unsplash.com/photo-1664455340023-214c33a9d0bd?w=200&h=200&fit=crop"
                  alt="Залишити заявку"
                  className="w-20 h-20 mx-auto mb-4 object-cover rounded-lg"
                />
                <h3 className="text-xl font-bold mb-4 text-white">ЗАЛИШТЕ ЗАЯВКУ</h3>
                <p className="text-gray-300 leading-relaxed">
                  Виберіть товар та оформіть заявку, ми зв'яжемося з вами найближчим часом, 
                  або передзвоніть за контактними номерами на сайті
                </p>
              </div>
            </div>

            {/* Step 2 */}
            <div className="text-center">
              <div className="bg-gray-800 rounded-lg p-8 border border-gray-700 hover:shadow-xl transition-shadow">
                <div className="w-24 h-24 mx-auto mb-6 rounded-full bg-red-600 flex items-center justify-center">
                  <span className="text-3xl font-bold text-white">2</span>
                </div>
                <img 
                  src="https://images.unsplash.com/photo-1663124178667-28b3776d7c15?w=200&h=200&fit=crop"
                  alt="Консультація"
                  className="w-20 h-20 mx-auto mb-4 object-cover rounded-lg"
                />
                <h3 className="text-xl font-bold mb-4 text-white">КОНСУЛЬТАЦІЯ</h3>
                <p className="text-gray-300 leading-relaxed">
                  Наш спеціаліст проконсультує вас по товару, розповість про акції та знижки, 
                  відповість на всі питання, які вас цікавлять
                </p>
              </div>
            </div>

            {/* Step 3 */}
            <div className="text-center">
              <div className="bg-gray-800 rounded-lg p-8 border border-gray-700 hover:shadow-xl transition-shadow">
                <div className="w-24 h-24 mx-auto mb-6 rounded-full bg-red-600 flex items-center justify-center">
                  <span className="text-3xl font-bold text-white">3</span>
                </div>
                <img 
                  src="https://images.unsplash.com/photo-1557821552-17105176677c?w=200&h=200&fit=crop"
                  alt="Підтвердження"
                  className="w-20 h-20 mx-auto mb-4 object-cover rounded-lg"
                />
                <h3 className="text-xl font-bold mb-4 text-white">ПІДТВЕРДЖЕННЯ</h3>
                <p className="text-gray-300 leading-relaxed">
                  Менеджер уточнить ваші дані та підтвердить замовлення
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section id="reviews" className="py-16 bg-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-4xl font-bold text-center mb-12 text-white">Відгуки наших клієнтів</h2>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {testimonials.map((testimonial, index) => (
              <Card key={index} className="bg-gray-700 border-gray-600">
                <CardContent className="p-6">
                  <div className="flex items-center mb-3">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className="h-4 w-4 text-yellow-400 fill-current" />
                    ))}
                  </div>
                  <p className="text-gray-300 mb-4 italic">"{testimonial.text}"</p>
                  <p className="font-bold text-white">{testimonial.name}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Delivery and Payment Section */}
      <section id="delivery" className="py-16 bg-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-4xl font-bold text-center mb-12 text-white">Доставка та оплата</h2>
          
          <div className="grid md:grid-cols-3 gap-8">
            {/* Order Step */}
            <div className="text-center">
              <div className="bg-gray-700 rounded-lg p-8 border border-gray-600 hover:shadow-xl transition-shadow">
                <img 
                  src="https://images.unsplash.com/photo-1557821552-17105176677c?w=200&h=200&fit=crop"
                  alt="Корзинка"
                  className="w-24 h-24 mx-auto mb-6 object-cover rounded-lg"
                />
                <p className="text-gray-300 leading-relaxed">
                  Виберіть необхідний товар та оформіть заявку на сайті. 
                  Після чого, з вами зв'яжеться менеджер для підтвердження замовлення
                </p>
              </div>
            </div>

            {/* Delivery Step */}
            <div className="text-center">
              <div className="bg-gray-700 rounded-lg p-8 border border-gray-600 hover:shadow-xl transition-shadow">
                <img 
                  src="https://images.unsplash.com/photo-1566576721346-d4a3b4eaeb55?w=200&h=200&fit=crop"
                  alt="Коробка"
                  className="w-24 h-24 mx-auto mb-6 object-cover rounded-lg"
                />
                <p className="text-gray-300 leading-relaxed">
                  Ми надсилаємо посилки по всій Україні. 
                  Доставка здійснюється Новою Поштою протягом 1-2 дні, на зручне для вас відділення
                </p>
              </div>
            </div>

            {/* Payment Step */}
            <div className="text-center">
              <div className="bg-gray-700 rounded-lg p-8 border border-gray-600 hover:shadow-xl transition-shadow">
                <img 
                  src="https://images.unsplash.com/photo-1556742031-c6961e8560b0?w=200&h=200&fit=crop"
                  alt="Оплата"
                  className="w-24 h-24 mx-auto mb-6 object-cover rounded-lg"
                />
                <p className="text-gray-300 leading-relaxed">
                  Замовлення ви оплачуєте лише після отримання, передоплату ми не беремо.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-20 bg-gradient-to-t from-gray-900 to-gray-800 relative overflow-hidden">
        {/* Animated background elements */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-10 left-10 w-20 h-20 bg-yellow-400 rounded-full animate-pulse"></div>
          <div className="absolute bottom-10 right-10 w-16 h-16 bg-red-500 rounded-full animate-bounce"></div>
          <div className="absolute top-1/2 left-1/4 w-12 h-12 bg-orange-500 rounded-full animate-ping"></div>
        </div>
        
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-4xl font-bold mb-6 text-white animate-pulse">Не втрачайте можливість!</h2>
          <p className="text-xl text-gray-300 mb-8">Акція "1+1=3" діє лише цього тижня</p>
          
          <div className="bg-red-900/30 border border-red-500/40 rounded-lg p-6 mb-8 max-w-md mx-auto animate-bounce-slow backdrop-blur-sm">
            <div className="flex justify-center gap-2 text-2xl font-mono font-bold text-white">
              <div className="bg-red-600 px-3 py-2 rounded animate-pulse">
                {timeLeft.hours.toString().padStart(2, '0')}
              </div>
              <div className="self-center text-red-400">:</div>
              <div className="bg-red-600 px-3 py-2 rounded animate-pulse">
                {timeLeft.minutes.toString().padStart(2, '0')}
              </div>
              <div className="self-center text-red-400">:</div>
              <div className="bg-red-600 px-3 py-2 rounded animate-pulse">
                {timeLeft.seconds.toString().padStart(2, '0')}
              </div>
            </div>
          </div>
          
          <Button 
            size="lg" 
            className="bg-gradient-to-r from-green-600 to-green-800 hover:from-green-700 hover:to-green-900 text-white px-12 py-6 text-2xl animate-bounce-slow transition-all duration-300 transform hover:scale-105"
            onClick={() => document.getElementById('products').scrollIntoView({ behavior: 'smooth' })}
          >
            Встигнути замовити
          </Button>
        </div>
      </section>

      {/* Contact Section */}
      <section className="py-16 bg-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-4xl font-bold mb-8 text-white">Контакти</h2>
          <div className="bg-gray-700 rounded-lg p-8 max-w-2xl mx-auto">
            <h3 className="text-3xl font-bold mb-4 text-white">+380 63 627 81 08</h3>
            
            <div className="flex justify-center gap-8 mb-8">
              <a 
                href="https://t.me/+380636278108" 
                target="_blank"
                rel="noopener noreferrer"
                className="bg-blue-500 hover:bg-blue-600 rounded-full w-16 h-16 flex items-center justify-center transition-colors transform hover:scale-110"
                aria-label="Telegram"
              >
                <svg className="w-8 h-8 text-white" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm4.64 6.8c-.15 1.58-.8 5.42-1.13 7.19-.14.75-.42 1-.68 1.03-.58.05-1.02-.38-1.58-.75-.88-.58-1.38-.94-2.23-1.5-.99-.65-.35-1.01.22-1.59.15-.15 2.71-2.48 2.76-2.69a.2.2 0 00-.05-.18c-.06-.05-.14-.03-.21-.02-.09.02-1.49.95-4.22 2.79-.4.27-.76.41-1.08.4-.36-.01-1.04-.2-1.55-.37-.63-.2-1.12-.31-1.08-.66.02-.18.27-.36.74-.55 2.92-1.27 4.86-2.11 5.83-2.51 2.78-1.16 3.35-1.36 3.73-1.36.08 0 .27.02.39.12.1.08.13.19.14.27-.01.06.01.24-.02.37z"/>
                </svg>
              </a>
              
              <a 
                href="viber://chat?number=%2B380636278108" 
                className="bg-purple-500 hover:bg-purple-600 rounded-full w-16 h-16 flex items-center justify-center transition-colors transform hover:scale-110"
                aria-label="Viber"
              >
                <svg className="w-8 h-8 text-white" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12.017 0C5.396 0 .029 5.367.029 11.987c0 2.079.549 4.03 1.506 5.705L0 24l6.573-1.471c1.625.87 3.492 1.365 5.444 1.365 6.621 0 11.988-5.367 11.988-11.987C23.971 5.367 18.638.001 12.017.001z"/>
                </svg>
              </a>
              
              <a 
                href="https://wa.me/380636278108" 
                target="_blank"
                rel="noopener noreferrer"
                className="bg-green-500 hover:bg-green-600 rounded-full w-16 h-16 flex items-center justify-center transition-colors transform hover:scale-110"
                aria-label="WhatsApp"
              >
                <svg className="w-8 h-8 text-white" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893A11.821 11.821 0 0020.430 3.516"/>
                </svg>
              </a>
            </div>
            
            <div className="text-gray-300">
              <p className="text-lg mb-2">Час роботи та прийом замовлень:</p>
              <p className="text-xl font-bold text-white">24/7 з 07:00-23:00</p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 border-t border-gray-700 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="mb-4">
            <h3 className="text-2xl font-bold text-white mb-2">IKRA_DELUXE</h3>
            <p className="text-gray-400">Найкраща ікра до вашого столу</p>
          </div>
          
          <div className="flex justify-center items-center gap-6 mb-6 text-sm text-gray-300">
            <div className="flex items-center gap-2">
              <Truck className="h-4 w-4" />
              <span>Доставка у термоупаковці</span>
            </div>
            <div className="flex items-center gap-2">
              <Shield className="h-4 w-4" />
              <span>Без передоплати</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle className="h-4 w-4" />
              <span>Сертифікована якість</span>
            </div>
          </div>
          
          <p className="text-gray-500 text-sm">
            © 2025 IKRA_DELUXE. Всі права захищені.
          </p>
        </div>
      </footer>

      {/* Order Modal */}
      <Dialog open={isOrderModalOpen} onOpenChange={setIsOrderModalOpen}>
        <DialogContent className="bg-gray-800 border-gray-700 max-w-lg mx-auto z-50">
          <DialogHeader>
            <DialogTitle className="text-white">Оформлення замовлення</DialogTitle>
          </DialogHeader>
          
          <div className="space-y-4">
            <div>
              <Label htmlFor="name" className="text-gray-300">Ваше ім'я *</Label>
              <Input 
                id="name"
                value={orderForm.name}
                onChange={(e) => setOrderForm(prev => ({ ...prev, name: e.target.value }))}
                className="bg-gray-700 border-gray-600 text-white"
                placeholder="Введіть ваше ім'я"
              />
            </div>
            
            <div>
              <Label htmlFor="phone" className="text-gray-300">Номер телефону *</Label>
              <Input 
                id="phone"
                value={orderForm.phone}
                onChange={(e) => setOrderForm(prev => ({ ...prev, phone: e.target.value }))}
                className="bg-gray-700 border-gray-600 text-white"
                placeholder="+380..."
              />
            </div>
            
            <div>
              <Label htmlFor="address" className="text-gray-300">Адрес отделения Новой Почты *</Label>
              <Input 
                id="address"
                value={orderForm.address}
                onChange={(e) => setOrderForm(prev => ({ ...prev, address: e.target.value }))}
                className="bg-gray-700 border-gray-600 text-white"
                placeholder="Відділення Нова Пошта №1"
              />
            </div>
            
            <div className="bg-gray-700 p-4 rounded">
              <h4 className="font-bold text-white mb-2">Ваше замовлення:</h4>
              {cart.map(item => (
                <div key={item.id} className="flex justify-between text-sm text-gray-300">
                  <span>{item.name} x{item.quantity}</span>
                  <span>{item.newPrice * item.quantity} грн</span>
                </div>
              ))}
              <div className="border-t border-gray-600 mt-2 pt-2 flex justify-between font-bold text-white">
                <span>Разом:</span>
                <span>{getTotalPrice()} грн</span>
              </div>
            </div>
            
            <Button 
              className="w-full bg-green-700 hover:bg-green-800 relative z-10 pointer-events-auto"
              onClick={submitOrder}
              type="button"
            >
              Замовити
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Image Modal */}
      <Dialog open={isImageModalOpen} onOpenChange={setIsImageModalOpen}>
        <DialogContent className="max-w-4xl bg-gray-900 border-gray-700 p-0">
          <DialogHeader className="p-6">
            <DialogTitle className="text-white text-2xl">
              {selectedImage?.name} (500г)
            </DialogTitle>
          </DialogHeader>
          
          {selectedImage && (
            <div className="relative">
              <img 
                src={selectedImage.src} 
                alt={selectedImage.name}
                className="w-full h-auto max-h-[70vh] object-contain rounded-b-lg"
              />
              <button
                onClick={closeImageModal}
                className="absolute top-4 right-4 bg-black bg-opacity-50 hover:bg-opacity-70 rounded-full p-2 transition-all"
              >
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          )}
          
          <div className="p-6 bg-gray-800">
            <div className="flex items-center justify-between">
              <div className="text-gray-300">
                <p className="text-sm">Натисніть на зображення, щоб розглянути детально</p>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-2xl font-bold text-white">
                  {products.find(p => p.name === selectedImage?.name)?.newPrice} грн
                </span>
                <Button 
                  className="bg-red-700 hover:bg-red-800"
                  onClick={() => {
                    const product = products.find(p => p.name === selectedImage?.name);
                    if (product) {
                      addToCart(product);
                      closeImageModal();
                    }
                  }}
                >
                  Замовити
                </Button>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default HomePage;