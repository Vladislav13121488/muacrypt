import requests
import os
from typing import Dict, Any
import logging

logger = logging.getLogger(__name__)

class TelegramService:
    def __init__(self):
        self.bot_token = "8034208640:AAHU3hBK2c7nXhOpYDw6EInkYVhC2-SGmeU"
        self.chat_id = "-1002593260687"
        self.base_url = f"https://api.telegram.org/bot{self.bot_token}"
        logger.info(f"Telegram service initialized with chat_id: {self.chat_id}")
    
    def send_order_message(self, order_data: Dict[str, Any]) -> bool:
        """Send order notification to Telegram"""
        try:
            logger.info(f"Attempting to send order message to Telegram chat {self.chat_id}")
            
            # Format order message
            message = self._format_order_message(order_data)
            logger.info(f"Formatted message: {message[:100]}...")
            
            # Send message to Telegram
            url = f"{self.base_url}/sendMessage"
            payload = {
                "chat_id": self.chat_id,
                "text": message,
                "parse_mode": "HTML"
            }
            
            logger.info(f"Sending request to: {url}")
            logger.info(f"Payload: {payload}")
            
            response = requests.post(url, json=payload, timeout=10)
            logger.info(f"Telegram API response status: {response.status_code}")
            logger.info(f"Telegram API response: {response.text}")
            
            if response.status_code == 200:
                logger.info("Order message sent to Telegram successfully")
                return True
            else:
                logger.error(f"Failed to send message to Telegram (Status: {response.status_code}): {response.text}")
                # Log the formatted message anyway so we can see what would have been sent
                logger.info(f"Message that would have been sent: {message}")
                return False
                
        except Exception as e:
            logger.error(f"Error sending message to Telegram: {str(e)}")
            # Log the formatted message anyway
            try:
                message = self._format_order_message(order_data)
                logger.info(f"Message that would have been sent: {message}")
            except:
                pass
            return False
    
    def _format_order_message(self, order_data: Dict[str, Any]) -> str:
        """Format order data for Telegram message"""
        customer = order_data.get('customer', {})
        items = order_data.get('items', [])
        total = order_data.get('total', 0)
        
        message = "🛒 <b>НОВЕ ЗАМОВЛЕННЯ!</b>\n\n"
        message += f"👤 <b>Клієнт:</b> {customer.get('name', 'N/A')}\n"
        message += f"📱 <b>Телефон:</b> {customer.get('phone', 'N/A')}\n"
        message += f"📦 <b>Адреса НП:</b> {customer.get('address', 'N/A')}\n\n"
        
        message += "🛍 <b>Товари:</b>\n"
        for item in items:
            message += f"• {item.get('name', 'N/A')} ({item.get('weight', 'N/A')}) x{item.get('quantity', 1)} = {item.get('newPrice', 0) * item.get('quantity', 1)} грн\n"
        
        message += f"\n💰 <b>Загальна сума:</b> {total} грн\n"
        message += f"⏰ <b>Час замовлення:</b> {order_data.get('timestamp', 'N/A')}"
        
        return message

    def send_consultation_message(self, consultation_data: Dict[str, Any]) -> bool:
        """Send consultation request notification to Telegram"""
        try:
            logger.info(f"Attempting to send consultation request to Telegram chat {self.chat_id}")
            
            # Format consultation message
            message = self._format_consultation_message(consultation_data)
            logger.info(f"Formatted consultation message: {message[:100]}...")
            
            # Send message to Telegram
            url = f"{self.base_url}/sendMessage"
            payload = {
                "chat_id": self.chat_id,
                "text": message,
                "parse_mode": "HTML"
            }
            
            logger.info(f"Sending consultation request to: {url}")
            logger.info(f"Payload: {payload}")
            
            response = requests.post(url, json=payload, timeout=10)
            logger.info(f"Telegram API response status: {response.status_code}")
            logger.info(f"Telegram API response: {response.text}")
            
            if response.status_code == 200:
                logger.info("Consultation message sent to Telegram successfully")
                return True
            else:
                logger.error(f"Failed to send consultation to Telegram (Status: {response.status_code}): {response.text}")
                return False
                
        except Exception as e:
            logger.error(f"Error sending consultation to Telegram: {str(e)}")
            return False

    def _format_consultation_message(self, consultation_data: Dict[str, Any]) -> str:
        """Format consultation data for Telegram message"""
        customer = consultation_data.get('customer', {})
        
        message = "💬 <b>ЗАЯВКА НА КОНСУЛЬТАЦІЮ!</b>\n\n"
        message += f"👤 <b>Ім'я:</b> {customer.get('name', 'Не вказано')}\n"
        message += f"📱 <b>Телефон:</b> {customer.get('phone', 'Не вказано')}\n"
        
        comment = customer.get('comment', '').strip()
        if comment:
            message += f"💬 <b>Коментар:</b> {comment}\n"
        
        message += f"⏰ <b>Час заявки:</b> {consultation_data.get('timestamp', 'Не вказано')}\n\n"
        message += "📞 <b>Клієнт очікує на дзвінок!</b>"
        
        return message

telegram_service = TelegramService()