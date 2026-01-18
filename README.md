## 🌈 大模型项目开发环境部署

### 后端技术
- 基于 python3.11 + mysql8 + weaviate + langchain + langsmith + langgraph + lightrag
- 使用软件版本
- python 3.11.5
- mysql 8.0.23

### 🚧 后端目录结构说明

- `agents`: 提供 API 测试代理，支持意图识别和任务执行
- `api_auto_run`: 测试用例执行框架，包括测试用例运行、数据管理、日志记录等
- `rag`: 用于API文档解析和检索，支持OpenAPI、Swagger格式转成数据库数据
- `tools`: 提供各类工具模块，包括测试用例生成、数据库查询、向量检索等
- `workflow`: 定义测试用例生成的工作流，基于状态机模型进行流程控制
- `datas`: 存放测试数据文件，如OpenAPI、Swagger、测试数据Excel等
- `config`: 测试用例生成
- `main.py`: 项目入口文件
- `service`: fastapi后端服务
- `utils`: 接口文档生成用例
- `logs`: 项目日志
- `mcp_tools`: mcp服务
- `.env`: 项目环境变量配置文件
- `requirements.txt`: 项目依赖包列表
- `static`: Swagger接口文档静态样式文件

### 🚧 linux启动前置软件环境mysql

```bash
# 启动mysql数据库服务
systemctl start mysqld
# 配置开机自启动
systemctl enable mysqld
```

### 安装依赖

```bash
# 安装依赖
pip install -r requirements.txt -i https://mirrors.aliyun.com/pypi/simple/

# weaviate服务，docker安装weaviate
docker run -p 8080:8080 -p 50051:50051 semitechnologies/weaviate:latest
# 向量数据库
http://localhost:8080
```

### 配置环境

`.env` 模板根据需要修改配置信息

### 运行后端

```bash
python main.py
```
## 安装前端依赖
```bash
npm install
```
## 启动前端
```bash
npm run dev
```

# AI智能体前端访问
http://localhost:8080

# 接口文档访问
http://localhost:8000/swagger

# LangSmith
https://smith.langchain.com/

# 硅基流动
https://cloud.siliconflow.cn/

# 知识库

配置env的大模型和数据库

进入到项目下的rag目录，执行

```bash
lightrag-server
```
启动成功后，访问

http://localhost:8000/docs
