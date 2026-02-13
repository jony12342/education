# 测试指南

## 概述

本项目使用pytest进行单元测试和集成测试。

## 安装测试依赖

```bash
# 安装所有依赖（包括测试依赖）
poetry install --with dev

# 或使用pip
pip install pytest pytest-cov pytest-asyncio pytest-mock httpx
```

## 测试结构

```
tests/
├── conftest.py              # pytest配置和fixtures
├── test_auth.py              # 认证测试
├── test_content.py           # 内容管理测试
├── test_learning.py          # 学习系统测试
├── test_parent.py            # 家长端测试
├── test_teacher.py           # 教师端测试
└── test_ai.py               # AI服务测试
```

## 运行测试

### 运行所有测试

```bash
# 基本运行
pytest

# 带覆盖率
pytest --cov=app --cov-report=html

# 详细输出
pytest -v
```

### 运行特定测试文件

```bash
# 运行单个文件
pytest tests/test_auth.py

# 运行特定测试
pytest tests/test_auth.py::test_register_user

# 运行包含关键字的测试
pytest -k "register"
```

### 运行特定类别的测试

```bash
# 只运行单元测试
pytest -m unit

# 只运行集成测试
pytest -m integration

# 运行认证相关测试
pytest -m auth

# 排除慢速测试
pytest -m "not slow"
```

### 并行运行测试

```bash
# 安装pytest-xdist
pip install pytest-xdist

# 使用多进程
pytest -n auto

# 指定进程数
pytest -n 4
```

## 测试覆盖

### 查看覆盖率报告

```bash
# 生成HTML报告
pytest --cov=app --cov-report=html

# 在浏览器中打开
open htmlcov/index.html
```

### 覆盖率目标

- 目标覆盖率: **80%**
- 核心模块: **90%+**
- API路由: **100%**

## 编写测试

### 测试模板

```python
import pytest
from fastapi.testclient import TestClient

def test_feature_description(client: TestClient, auth_headers: dict):
    """
    Test feature description.

    Args:
        client: Test client fixture
        auth_headers: Auth headers fixture
    """
    # Arrange - 准备测试数据
    test_data = {"key": "value"}

    # Act - 执行操作
    response = client.post(
        "/api/v1/endpoint",
        headers=auth_headers,
        json=test_data
    )

    # Assert - 验证结果
    assert response.status_code == 200
    data = response.json()
    assert data["key"] == "expected_value"
```

### 使用Fixtures

```python
def test_with_fixtures(
    client: TestClient,
    db_session: Session,
    auth_headers: dict,
    test_user_data: dict
):
    """Test using multiple fixtures."""
    # Use client to make requests
    response = client.get("/api/v1/endpoint", headers=auth_headers)

    # Use db_session for database operations
    from app.models.user import User
    user = db_session.query(User).first()

    # Use test_user_data for test data
    assert response.status_code == 200
```

### 异步测试

```python
import pytest
from httpx import AsyncClient

@pytest.mark.asyncio
async def test_async_endpoint():
    """Test async endpoint."""
    async with AsyncClient(app=app, base_url="http://test") as client:
        response = await client.get("/api/v1/endpoint")
        assert response.status_code == 200
```

### Mock外部依赖

```python
from unittest.mock import patch, MagicMock

def test_with_mock(client: TestClient):
    """Test with mocked external service."""
    with patch('app.services.ai_service.ai_service') as mock_ai:
        # Configure mock
        mock_ai.evaluate_essay.return_value = {
            "score": 85,
            "feedback": "Good work!"
        }

        # Test endpoint
        response = client.post(
            "/api/v1/ai/essay/evaluate",
            json={"essay_content": "test"}
        )

        assert response.status_code == 200
        assert mock_ai.evaluate_essay.called
```

## 测试类别

### 1. 单元测试 (Unit Tests)

测试单个函数或方法，不依赖外部服务。

```python
def test_password_hashing():
    """Test password hashing function."""
    from app.core.security import get_password_hash

    password = "testpass123"
    hashed = get_password_hash(password)

    assert hashed != password
    assert verify_password(password, hashed)
```

### 2. 集成测试 (Integration Tests)

测试多个组件协同工作，使用真实数据库。

```python
def test_user_registration_flow(client: TestClient):
    """Test complete user registration flow."""
    response = client.post("/api/v1/auth/register", json={
        "username": "testuser",
        "password": "pass123"
    })

    assert response.status_code == 200

    # Verify user in database
    user = db.query(User).filter_by(username="testuser").first()
    assert user is not None
```

### 3. API测试

测试HTTP端点。

```python
@pytest.mark.parametrize("endpoint,method,status", [
    ("/api/v1/auth/me", "get", 200),
    ("/api/v1/auth/login", "post", 200),
    ("/api/v1/invalid", "get", 404),
])
def test_endpoints(client: TestClient, endpoint: str, method: str, status: int):
    """Test multiple endpoints."""
    if method == "get":
        response = client.get(endpoint)
    elif method == "post":
        response = client.post(endpoint)

    assert response.status_code == status
```

### 4. 权限测试

测试访问控制。

```python
def test_protected_endpoint_without_auth(client: TestClient):
    """Test accessing protected endpoint without auth."""
    response = client.get("/api/v1/auth/me")
    assert response.status_code == 401


def test_student_access_teacher_endpoint(client: TestClient, student_headers: dict):
    """Test student accessing teacher endpoint."""
    response = client.get(
        "/api/v1/teacher/classes",
        headers=student_headers
    )
    assert response.status_code == 403
```

## 最佳实践

### 1. 测试命名

```python
# ✅ 好的命名
def test_user_registration_success()
def test_user_registration_with_duplicate_username()
def test_user_registration_invalid_email()

# ❌ 不好的命名
def test_user()
def test1()
```

### 2. AAA模式

```python
def test_aaa_pattern(client: TestClient):
    """Test using Arrange-Act-Assert pattern."""

    # Arrange (准备)
    payload = {"username": "test", "password": "pass"}

    # Act (执行)
    response = client.post("/api/v1/auth/login", json=payload)

    # Assert (断言)
    assert response.status_code == 200
    assert "token" in response.json()
```

### 3. 独立性

```python
# 每个测试应该独立运行
def test_independent_test_1(client: TestClient):
    """Test that doesn't depend on other tests."""
    # Setup
    user_data = create_test_user()

    # Test
    response = client.post("/api/v1/endpoint", json=user_data)
    assert response.status_code == 200


def test_independent_test_2(client: TestClient):
    """This test should work even if test_1 fails."""
    # Own setup, not depending on test_1
    user_data = create_test_user(username="different")
    response = client.post("/api/v1/endpoint", json=user_data)
    assert response.status_code == 200
```

### 4. 清理

```python
@pytest.fixture(autouse=True)
def cleanup_db(db_session: Session):
    """Clean up database after each test."""
    yield
    # Clean up test data
    db_session.query(User).delete()
    db_session.commit()
```

## CI/CD集成

### GitHub Actions示例

```yaml
name: Tests

on: [push, pull_request]

jobs:
  test:
    runs-on: ubuntu-latest

    steps:
      - uses: actions/checkout@v3

      - name: Set up Python
        uses: actions/setup-python@v4
        with:
          python-version: '3.11'

      - name: Install dependencies
        run: |
          pip install poetry
          poetry install --with dev

      - name: Run tests
        run: pytest --cov=app --cov-report=xml

      - name: Upload coverage
        uses: codecov/codecov-action@v3
        with:
          files: ./coverage.xml
```

## 调试测试

### 查看打印输出

```bash
pytest -s
```

### 在第一个失败时停止

```bash
pytest -x
```

### 进入调试器

```bash
pytest --pdb
```

### 本地调试

```python
def test_with_debugger(client: TestClient):
    """Test for debugging."""
    import pdb; pdb.set_trace()  # Breakpoint

    response = client.get("/api/v1/endpoint")
    assert response.status_code == 200
```

## 性能测试

```python
def test_response_time(client: TestClient):
    """Test API response time."""
    import time

    start = time.time()
    response = client.get("/api/v1/endpoint")
    duration = time.time() - start

    assert response.status_code == 200
    assert duration < 1.0  # Should respond in under 1 second
```

## 常见问题

### Q: 如何测试需要认证的端点？

使用 `auth_headers` fixture:
```python
def test_authenticated_endpoint(client: TestClient, auth_headers: dict):
    response = client.get("/api/v1/protected", headers=auth_headers)
    assert response.status_code == 200
```

### Q: 如何测试文件上传？

```python
def test_file_upload(client: TestClient, auth_headers: dict):
    from io import BytesIO

    file_content = b"test file content"
    files = {"file": ("test.txt", BytesIO(file_content), "text/plain")}

    response = client.post(
        "/api/v1/upload",
        headers=auth_headers,
        files=files
    )
    assert response.status_code == 200
```

### Q: 如何测试异步代码？

使用 pytest-asyncio:
```python
@pytest.mark.asyncio
async def test_async_function():
    result = await async_function()
    assert result is not None
```

## 总结

- ✅ 编写测试前先写失败的测试（TDD）
- ✅ 每个测试只验证一件事
- ✅ 使用描述性的测试名称
- ✅ 保持测试简单和可读
- ✅ 使用fixtures减少重复代码
- ✅ 定期运行测试确保质量
- ✅ 保持高测试覆盖率

## 参考资源

- [Pytest文档](https://docs.pytest.org/)
- [FastAPI测试文档](https://fastapi.tiangolo.com/tutorial/testing/)
- [pytest-cov文档](https://pytest-cov.readthedocs.io/)
