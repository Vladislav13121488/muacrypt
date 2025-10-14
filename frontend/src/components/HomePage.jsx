import React, { useState, useEffect } from 'react';
import { Button } from './ui/button';
import { Card, CardContent } from './ui/card';
import { Badge } from './ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { ShoppingCart, Clock, CheckCircle, Shield, Truck, Phone, Star } from 'lucide-react';
import { products, bundles, testimonials, certificates } from '../mock';

const HomePage = () => {
  const [cart, setCart] = useState([]);
  const [timeLeft, setTimeLeft] = useState({
    hours: 4,
    minutes: 0,
    seconds: 0
  });
  const [isOrderModalOpen, setIsOrderModalOpen] = useState(false);
  const [orderForm, setOrderForm] = useState({ name: '', phone: '' });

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

  const submitOrder = () => {
    if (!orderForm.name || !orderForm.phone) {
      alert('Будь ласка, заповніть всі поля!');
      return;
    }
    
    // Mock order submission - in real app would send to Telegram bot
    const orderData = {
      customer: orderForm,
      items: cart,
      total: getTotalPrice()
    };
    
    console.log('Order submitted:', orderData);
    alert('Замовлення відправлено! Ми зв\'яжемося з вами найближчим часом.');
    
    // Reset
    setCart([]);
    setOrderForm({ name: '', phone: '' });
    setIsOrderModalOpen(false);
  };

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      {/* Header */}
      <header className="bg-gray-800 border-b border-gray-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div className="flex items-center gap-8">
              <h1 className="text-3xl font-bold text-white tracking-wider">IKRA_DELUXE</h1>
              <p className="text-gray-300 text-lg">Найкраща ікра до вашого столу</p>
            </div>
            
            <div className="flex items-center gap-6">
              <div className="text-right">
                <p className="text-gray-300 text-sm">Замовлення:</p>
                <p className="text-white font-bold text-lg">+380636278108</p>
              </div>
              
              <Dialog>
              <DialogTrigger asChild>
                <Button variant="outline" className="relative border-gray-600 hover:border-gray-500">
                  <ShoppingCart className="h-5 w-5 mr-2" />
                  Корзина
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
      </header>

      {/* Hero Section */}
      <section className="relative py-20 bg-gradient-to-b from-gray-900 to-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-5xl md:text-6xl font-bold mb-6 text-white">
            Справжня ікра преміум якості
          </h2>
          
          {/* Promo Timer */}
          <div className="bg-red-900/20 border border-red-500/30 rounded-lg p-6 mb-8 max-w-2xl mx-auto">
            <div className="flex items-center justify-center gap-2 mb-4">
              <Clock className="h-6 w-6 text-red-400" />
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
                <div className="aspect-w-16 aspect-h-12">
                  <img 
                    src={product.image} 
                    alt={product.name}
                    className="w-full h-48 object-cover rounded-t-lg"
                  />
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
          <h3 className="text-3xl font-bold text-center mb-8 text-white">Набори зі знижкою</h3>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {bundles.map(bundle => (
              <Card key={bundle.id} className="bg-gradient-to-br from-yellow-900/20 to-red-900/20 border-yellow-500/30 hover:shadow-2xl transition-all duration-300 hover:scale-105">
                <div className="aspect-w-16 aspect-h-12">
                  <img 
                    src={bundle.image} 
                    alt={bundle.name}
                    className="w-full h-48 object-cover rounded-t-lg"
                  />
                </div>
                <CardContent className="p-6">
                  <Badge className="mb-2 bg-yellow-600 text-black font-bold">1+1=3</Badge>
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

      {/* Testimonials */}
      <section className="py-16 bg-gray-800">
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
                  <p className="text-gray-300 mb-4 italic">"${testimonial.text}"</p>
                  <p className="font-bold text-white">{testimonial.name}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Certificates Section */}
      <section className="py-16 bg-gray-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-4xl font-bold text-center mb-12 text-white">Сертифікати якості</h2>
          
          <div className="grid md:grid-cols-3 gap-8">
            {certificates.map((cert, index) => (
              <div key={index} className="bg-gray-800 rounded-lg p-4 hover:shadow-xl transition-shadow">
                <img 
                  src={cert} 
                  alt={`Сертифікат ${index + 1}`}
                  className="w-full h-64 object-cover rounded-lg"
                />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section className="py-16 bg-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-4xl font-bold mb-8 text-white">Контакти</h2>
          <div className="bg-gray-700 rounded-lg p-8 max-w-2xl mx-auto">
            <h3 className="text-xl font-bold mb-4 text-white">Зв'язатися з нами:</h3>
            <div className="space-y-2 text-gray-300">
              <p><strong>Телефон:</strong> +380636278108</p>
              <p><strong>Viber:</strong> +380636278108</p>
              <p><strong>Telegram:</strong> +380636278108</p>
              <p><strong>WhatsApp:</strong> +380636278108</p>
            </div>
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-20 bg-gradient-to-t from-gray-900 to-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-4xl font-bold mb-6 text-white">Не втрачайте можливість!</h2>
          <p className="text-xl text-gray-300 mb-8">Акція "1+1=3" діє лише цього тижня</p>
          
          <div className="bg-red-900/20 border border-red-500/30 rounded-lg p-6 mb-8 max-w-md mx-auto">
            <div className="flex justify-center gap-2 text-2xl font-mono font-bold text-white">
              <div className="bg-red-600 px-3 py-2 rounded">
                {timeLeft.hours.toString().padStart(2, '0')}
              </div>
              <div className="self-center text-red-400">:</div>
              <div className="bg-red-600 px-3 py-2 rounded">
                {timeLeft.minutes.toString().padStart(2, '0')}
              </div>
              <div className="self-center text-red-400">:</div>
              <div className="bg-red-600 px-3 py-2 rounded">
                {timeLeft.seconds.toString().padStart(2, '0')}
              </div>
            </div>
          </div>
          
          <Button 
            size="lg" 
            className="bg-green-700 hover:bg-green-800 text-white px-12 py-6 text-2xl animate-pulse"
            onClick={() => document.getElementById('products').scrollIntoView({ behavior: 'smooth' })}
          >
            Встигнути замовити
          </Button>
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
            © 2024 IKRA_DELUXE. Всі права захищені.
          </p>
        </div>
      </footer>

      {/* Order Modal */}
      <Dialog open={isOrderModalOpen} onOpenChange={setIsOrderModalOpen}>
        <DialogContent className="bg-gray-800 border-gray-700">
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
              className="w-full bg-green-700 hover:bg-green-800"
              onClick={submitOrder}
            >
              Замовити
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default HomePage;