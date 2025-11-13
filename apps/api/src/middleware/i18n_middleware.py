"""
国际化中间件

自动从请求头中提取 Accept-Language 并设置到请求上下文中。
"""

from starlette.middleware.base import BaseHTTPMiddleware
from starlette.requests import Request
from fastapi import FastAPI


class I18nMiddleware(BaseHTTPMiddleware):
    """国际化中间件"""

    SUPPORTED_LANGUAGES = ["zh-CN", "ja-JP", "en-US"]
    DEFAULT_LANGUAGE = "zh-CN"

    async def dispatch(self, request: Request, call_next):
        """处理请求并提取语言信息"""
        # 从 Accept-Language 头部提取语言
        accept_language = request.headers.get("Accept-Language", self.DEFAULT_LANGUAGE)
        
        # 解析 Accept-Language (格式: zh-CN,zh;q=0.9,en;q=0.8)
        language = self._parse_accept_language(accept_language)
        
        # 将语言信息存储到请求状态中
        request.state.language = language
        
        # 继续处理请求
        response = await call_next(request)
        
        # 在响应头中添加 Content-Language
        response.headers["Content-Language"] = language
        
        return response

    def _parse_accept_language(self, accept_language: str) -> str:
        """
        解析 Accept-Language 头部
        
        Args:
            accept_language: Accept-Language 头部值
            
        Returns:
            支持的语言代码，如 "zh-CN"
        """
        if not accept_language:
            return self.DEFAULT_LANGUAGE
            
        # 解析所有语言偏好
        languages = []
        for lang_part in accept_language.split(","):
            lang_part = lang_part.strip()
            if ";" in lang_part:
                lang, _ = lang_part.split(";", 1)
                lang = lang.strip()
            else:
                lang = lang_part
                
            languages.append(lang)
        
        # 查找第一个支持的语言
        for lang in languages:
            # 精确匹配
            if lang in self.SUPPORTED_LANGUAGES:
                return lang
            
            # 模糊匹配 (例如 "zh" 匹配 "zh-CN")
            for supported_lang in self.SUPPORTED_LANGUAGES:
                if supported_lang.startswith(lang) or lang.startswith(supported_lang.split("-")[0]):
                    return supported_lang
        
        return self.DEFAULT_LANGUAGE


def setup_i18n_middleware(app: FastAPI):
    """
    设置国际化中间件
    
    Args:
        app: FastAPI 应用实例
    """
    app.add_middleware(I18nMiddleware)

