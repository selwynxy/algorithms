-- 创建必要的PostgreSQL扩展
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";
CREATE EXTENSION IF NOT EXISTS "btree_gin";

-- 设置时区
SET timezone = 'Asia/Shanghai';

-- 创建用于全文搜索的配置
CREATE TEXT SEARCH CONFIGURATION chinese (COPY = simple);

-- 输出初始化信息
DO $$
BEGIN
    RAISE NOTICE '数据库扩展初始化完成';
    RAISE NOTICE '已安装扩展: uuid-ossp, pg_trgm, btree_gin';
    RAISE NOTICE '时区设置: Asia/Shanghai';
END $$;