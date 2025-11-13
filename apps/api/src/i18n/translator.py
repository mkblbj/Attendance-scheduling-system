"""
翻译器核心模块

提供基于请求语言的翻译功能。
"""

import json
from pathlib import Path
from typing import Dict, Optional
from functools import lru_cache


class Translator:
    """翻译器类"""

    SUPPORTED_LANGUAGES = ["zh-CN", "ja-JP", "en-US"]
    DEFAULT_LANGUAGE = "zh-CN"

    def __init__(self):
        self._translations: Dict[str, Dict[str, str]] = {}
        self._load_translations()

    def _load_translations(self):
        """加载所有语言的翻译文件"""
        locales_dir = Path(__file__).parent / "locales"
        
        for lang in self.SUPPORTED_LANGUAGES:
            locale_file = locales_dir / f"{lang}.json"
            if locale_file.exists():
                with open(locale_file, "r", encoding="utf-8") as f:
                    self._translations[lang] = json.load(f)
            else:
                self._translations[lang] = {}

    def translate(
        self, 
        key: str, 
        language: Optional[str] = None,
        **kwargs
    ) -> str:
        """
        翻译指定的键
        
        Args:
            key: 翻译键（中文）
            language: 目标语言，如 "zh-CN", "ja-JP", "en-US"
            **kwargs: 用于字符串格式化的参数
            
        Returns:
            翻译后的文本，如果找不到翻译则返回原键
            
        Examples:
            >>> translator.translate("用户登录", language="ja-JP")
            "ユーザーログイン"
            
            >>> translator.translate("欢迎 {name}", language="en-US", name="John")
            "Welcome John"
        """
        if not language or language not in self.SUPPORTED_LANGUAGES:
            language = self.DEFAULT_LANGUAGE
            
        # 获取翻译
        translation = self._translations.get(language, {}).get(key, key)
        
        # 如果有参数，进行格式化
        if kwargs:
            try:
                translation = translation.format(**kwargs)
            except (KeyError, ValueError):
                pass
                
        return translation

    def get_supported_languages(self) -> list[str]:
        """获取支持的语言列表"""
        return self.SUPPORTED_LANGUAGES.copy()


# 全局翻译器实例
_translator_instance: Optional[Translator] = None


@lru_cache(maxsize=1)
def get_translator() -> Translator:
    """获取翻译器单例"""
    global _translator_instance
    if _translator_instance is None:
        _translator_instance = Translator()
    return _translator_instance


def translate(key: str, language: Optional[str] = None, **kwargs) -> str:
    """
    便捷的翻译函数
    
    Args:
        key: 翻译键（中文）
        language: 目标语言
        **kwargs: 格式化参数
        
    Returns:
        翻译后的文本
    """
    translator = get_translator()
    return translator.translate(key, language, **kwargs)

