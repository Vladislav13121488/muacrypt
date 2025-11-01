import React, { useEffect } from 'react';
import { Button } from './ui/button';
import { Card, CardContent } from './ui/card';
import { CheckCircle, Package, Phone } from 'lucide-react';

const ThankYouPage = () => {
  useEffect(() => {
    // Получаем данные заказа из URL параметров
    const urlParams = new URLSearchParams(window.location.search);
    const orderId = urlParams.get('order_id');
    const orderValue = parseFloat(urlParams.get('value')) || 1.0;
    
    console.log('🎯 Thank You page loaded with order data:', { orderId, orderValue });
    
    // Google Ads конверсия "Покупка"
    if (typeof gtag !== 'undefined') {
      gtag('event', 'conversion', {
        'send_to': 'AW-17678984685/GT-KVJ72T2T',
        'value': orderValue,
        'currency': 'UAH',
        'transaction_id': orderId
      });
      
      console.log('✅ Google Ads conversion event sent:', {
        send_to: 'AW-17678984685/GT-KVJ72T2T',
        value: orderValue,
        currency: 'UAH',
        transaction_id: orderId
      });
    } else {
      console.warn('⚠️ gtag not loaded');
    }
  }, []);

  const handleBackToSite = () => {
    window.location.href = '/';
  };

  const handleCallUs = () => {
    window.location.href = 'tel:+380636278108';
  };

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      {/* Header */}
      <header className="bg-gray-800 border-b border-gray-700">
        <div className="max-w-7xl mx-auto px-4 py-6 text-center">
          <h1 className="text-3xl font-bold bg-gradient-to-r from-yellow-400 via-amber-500 to-yellow-600 bg-clip-text text-transparent">
            IKRA_DELUXE
          </h1>
          <p className="text-gray-300 mt-2">Найкраща ікра до вашого столу</p>
        </div>
      </header>

      {/* Thank You Content */}
      <main className="max-w-4xl mx-auto px-4 py-16">
        <div className="text-center">
          {/* Success Icon */}
          <div className="mb-8">
            <CheckCircle className="h-24 w-24 text-green-500 mx-auto" />
          </div>

          {/* Main Message */}
          <h1 className="text-5xl font-bold mb-6 text-white">
            Дякуємо за покупку!
          </h1>
          
          <p className="text-xl text-gray-300 mb-12 max-w-2xl mx-auto">
            Ваше замовлення успішно прийнято! Наш менеджер зв'яжеться з вами найближчим часом для підтвердження деталей.
          </p>

          {/* Order Info Cards */}
          <div className="grid md:grid-cols-3 gap-8 mb-12">
            <Card className="bg-gray-800 border-gray-700">
              <CardContent className="p-6 text-center">
                <Package className="h-12 w-12 text-blue-400 mx-auto mb-4" />
                <h3 className="text-lg font-bold text-white mb-2">Обробка замовлення</h3>
                <p className="text-gray-300">Протягом 30 хвилин ми зв'яжемося для підтвердження</p>
              </CardContent>
            </Card>

            <Card className="bg-gray-800 border-gray-700">
              <CardContent className="p-6 text-center">
                <Phone className="h-12 w-12 text-green-400 mx-auto mb-4" />
                <h3 className="text-lg font-bold text-white mb-2">Консультація</h3>
                <p className="text-gray-300">Готові відповісти на всі ваші питання</p>
              </CardContent>
            </Card>

            <Card className="bg-gray-800 border-gray-700">
              <CardContent className="p-6 text-center">
                <CheckCircle className="h-12 w-12 text-yellow-400 mx-auto mb-4" />
                <h3 className="text-lg font-bold text-white mb-2">Доставка</h3>
                <p className="text-gray-300">Новою Поштою протягом 1-2 днів по всій Україні</p>
              </CardContent>
            </Card>
          </div>

          {/* Contact Info */}
          <div className="bg-gray-800 rounded-lg p-8 mb-8">
            <h3 className="text-2xl font-bold text-white mb-4">Зв'язатися з нами:</h3>
            <div className="flex justify-center items-center gap-8">
              <div className="text-center">
                <p className="text-3xl font-bold text-white mb-2">+380 63 627 81 08</p>
                <p className="text-gray-300">24/7 з 07:00-23:00</p>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row justify-center gap-4">
            <Button 
              onClick={handleBackToSite}
              className="bg-green-700 hover:bg-green-800 text-white px-8 py-3 text-lg"
            >
              Повернутися на сайт
            </Button>
            
            <Button 
              onClick={handleCallUs}
              variant="outline"
              className="border-gray-600 hover:border-gray-500 text-white px-8 py-3 text-lg"
            >
              Зателефонувати зараз
            </Button>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-gray-800 border-t border-gray-700 py-8 mt-16">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <p className="text-gray-500 text-sm">
            © 2025 IKRA_DELUXE. Всі права захищені.
          </p>
        </div>
      </footer>
    </div>
  );
};

export default ThankYouPage;