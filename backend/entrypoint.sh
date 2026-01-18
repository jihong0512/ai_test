#!/bin/sh

# 启动数据库
if [ $? -ne 0 ];then
    echo '数据库连接失败重启'
    exit 1
fi

# 启动gunicorn服务
gunicorn main:app -c gunicorn.py
