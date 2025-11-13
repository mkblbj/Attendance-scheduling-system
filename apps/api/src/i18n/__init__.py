"""
多语言支持模块

提供后端 API 响应的多语言支持。
翻译键使用中文（开发者母语），其他语言进行翻译。
"""

from .translator import Translator, get_translator, translate

__all__ = ["Translator", "get_translator", "translate"]

