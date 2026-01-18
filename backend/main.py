from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import os
from dotenv import load_dotenv
from fastapi.openapi.docs import get_swagger_ui_html, get_swagger_ui_oauth2_redirect_html, get_redoc_html
from starlette.staticfiles import StaticFiles
from tortoise import Tortoise
from service.user.models import User
from utils.auth import AuthUtils
import logging
import logging.handlers
# 导入并注册各模块的路由
from service.user.api import router as user_router
from service.project.api import router as project_router
from service.environment.api import router as environment_router
from service.function.api import router as function_router
from service.interface.api import router as interface_router
from service.management.api import router as management_router
from service.execution.api import router as execution_router
import uvicorn

# 加载环境变量
load_dotenv()

# 配置日志
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


# 数据库初始化和关闭函数
async def init_db():
    await Tortoise.init(config=TORTOISE_ORM)
    await Tortoise.generate_schemas()
    # 初始化管理员账号
    await init_admin_user()


async def init_admin_user():
    """初始化管理员账号"""
    # 从环境变量获取管理员配置
    admin_username = os.getenv("ADMIN_USERNAME", "admin")
    admin_password = os.getenv("ADMIN_PASSWORD", "123456")
    # 原子化创建管理员，避免并发启动时的重复插入
    hashed_password = AuthUtils.get_password_hash(admin_password)
    admin_user, created = await User.get_or_create(
        username=admin_username,
        defaults={
            "password": hashed_password,
            "email": f"{admin_username}@admin.com",
            "real_name": "系统管理员",
            "is_active": True,
            "is_superuser": True,
        }
    )
    if created:
        logger.info(f"管理员账号创建成功: {admin_username}")
    else:
        logger.info(f"管理员账号已存在: {admin_username}")


async def close_db():
    await Tortoise.close_connections()


# 创建生命周期管理器
@asynccontextmanager
async def lifespan(app: FastAPI):
    # 启动时初始化数据库
    await init_db()
    # 获取日志记录器
    logger = logging.getLogger("uvicorn.access")
    # 创建滚动文件处理器，最大文件大小为10MB
    handler = logging.handlers.RotatingFileHandler("logs/py.log", mode="a", maxBytes=100 * 1024)
    # 设置日志格式
    handler.setFormatter(logging.Formatter("%(asctime)s - %(levelname)s - %(message)s"))
    # 添加处理器到记录器
    logger.addHandler(handler)
    yield
    # 关闭时清理数据库连接
    await close_db()
    for handler in logger.handlers:
        logger.removeHandler(handler)
        handler.close()


# 创建FastAPI应用实例
app = FastAPI(lifespan=lifespan, docs_url=None, redoc_url=None, title="智能测试平台后端",
              description="v0.1.0版接口文档", version="0.1.0", summary="这个是由fastapi生成的智能测试平台接口文档")


# 接口文档
@app.get("/swagger", include_in_schema=False)
async def custom_swagger_ui_html():
    """swagger接口文档静态文件"""
    return get_swagger_ui_html(openapi_url=app.openapi_url, title=app.title + " - Swagger UI",
                               oauth2_redirect_url=app.swagger_ui_oauth2_redirect_url,
                               swagger_js_url="/static/swagger-ui-bundle.js",
                               swagger_css_url="/static/swagger-ui.css")


@app.get(app.swagger_ui_oauth2_redirect_url, include_in_schema=False)
async def swagger_ui_redirect():
    """swagger接口文档"""
    return get_swagger_ui_oauth2_redirect_html()


@app.get("/redoc", include_in_schema=False)
async def redoc_html():
    """redoc接口文档"""
    return get_redoc_html(openapi_url=app.openapi_url, title=app.title + " - ReDoc",
                          redoc_js_url="/static/redoc.standalone.js")


# 接口文档的静态文件路径
app.mount("/static", StaticFiles(directory="static"), name="static")

# 配置CORS中间件
app.add_middleware(
    CORSMiddleware,
    # 指定前端调试来源，避免凭证模式与通配符冲突
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"]
)


# 注册路由
@app.get("/", tags=['根路由'], summary="检查服务")
async def root():
    return {"message": "AI测试平台API服务正在运行"}


# 平台数据库连接配置（使用离散环境变量拼接）
db_host = os.getenv("DATA_BASE_HOST", "localhost")
db_port = os.getenv("DATA_BASE_PORT", "3306")
db_user = os.getenv("DATA_BASE_USER", "root")
db_password = os.getenv("DATA_BASE_PASSWORD", "123456py")
db_name = os.getenv("DATA_BASE_NAME", "ai_test")
DATABASE_URL = f"mysql://{db_user}:{db_password}@{db_host}:{db_port}/{db_name}"

TORTOISE_ORM = {
    "connections": {
        "default": DATABASE_URL
    },
    "apps": {
        "models": {
            "models": [
                "service.user.models",
                "service.project.models",
                "service.environment.models",
                "service.function.models",
                "service.interface.models",
                "service.execution.models",
                "service.management.models",
            ],
            "default_connection": "default",
        }
    },
}

app.include_router(user_router, prefix="/user", tags=["用户管理"])
app.include_router(project_router, prefix="/project", tags=["项目管理"])
app.include_router(environment_router, prefix="/environment", tags=["测试环境"])
app.include_router(function_router, prefix="/function", tags=["功能测试"])
app.include_router(interface_router, prefix="/interface", tags=["接口测试"])
app.include_router(management_router, prefix="/management", tags=["测试管理"])
app.include_router(execution_router, prefix="/execution", tags=["测试执行"])

if __name__ == "__main__":
    uvicorn.run(
        app="main:app",
        host="0.0.0.0",
        port=8000,
        reload=True,
        log_level="info"
    )
