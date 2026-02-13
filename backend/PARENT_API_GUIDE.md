# 家长端功能API完整实现文档

## 概述

家长端功能已完整实现，包含**17个API端点**，涵盖孩子管理、实时监控、时间控制、学习报告和学习目标等核心功能。

---

## 功能模块

### 1. 孩子管理 (5个端点)

#### 1.1 获取孩子列表
```http
GET /api/v1/parent/children
Authorization: Bearer <token>
```

**功能**: 获取家长关联的所有孩子列表

**响应示例**:
```json
[
  {
    "id": 1,
    "user_id": 101,
    "real_name": "张小明",
    "grade": 5,
    "class_id": 1,
    "school_id": 1,
    "birthday": "2015-06-01T00:00:00",
    "gender": "male",
    "interests": ["数学", "音乐"],
    "weak_subjects": ["英语"],
    "avatar": "https://example.com/avatar.jpg",
    "relationship": "father",
    "created_at": "2025-01-01T00:00:00"
  }
]
```

#### 1.2 添加孩子
```http
POST /api/v1/parent/children
Authorization: Bearer <token>
Content-Type: application/json

{
  "real_name": "张小红",
  "grade": 3,
  "class_id": 2,
  "school_id": 1,
  "birthday": "2017-03-15T00:00:00",
  "gender": "female",
  "interests": ["绘画", "阅读"],
  "weak_subjects": ["数学"],
  "avatar": "https://example.com/avatar2.jpg",
  "relationship": "mother"
}
```

**功能**: 创建新的孩子账户，自动生成用户名和临时密码

**特性**:
- 自动创建学生账户
- 建立家长-孩子关联关系
- 自动验证关系
- 保存兴趣和弱科信息

#### 1.3 更新孩子信息
```http
PUT /api/v1/parent/children/{child_id}
Authorization: Bearer <token>
Content-Type: application/json

{
  "real_name": "张小明",
  "grade": 6,
  "interests": ["数学", "编程", "音乐"],
  "avatar": "https://example.com/new-avatar.jpg"
}
```

**功能**: 更新孩子的个人资料信息

#### 1.4 获取孩子详情
```http
GET /api/v1/parent/children/{child_id}
Authorization: Bearer <token>
```

**功能**: 获取指定孩子的详细信息

#### 1.5 移除孩子
```http
DELETE /api/v1/parent/children/{child_id}
Authorization: Bearer <token>
```

**功能**: 解除家长与孩子的关联（不删除孩子账户）

---

### 2. 实时学习监控 (2个端点)

#### 2.1 获取学习活动记录
```http
GET /api/v1/parent/children/{child_id}/activity?days=7
Authorization: Bearer <token>
```

**功能**: 获取指定天数内的学习活动记录

**查询参数**:
- `days`: 天数 (1-90，默认7)

**响应示例**:
```json
{
  "child_id": 101,
  "days_analyzed": 7,
  "total_activity_days": 5,
  "activities": [
    {
      "date": "2025-01-15",
      "total_minutes": 120,
      "exercises": 3,
      "lessons": 2,
      "activities": [
        {
          "type": "exercise_complete",
          "subject": "数学",
          "started_at": "2025-01-15T10:00:00",
          "study_minutes": 30
        },
        {
          "type": "lesson_complete",
          "subject": "语文",
          "started_at": "2025-01-15T14:00:00",
          "study_minutes": 45
        }
      ]
    }
  ]
}
```

**特性**:
- 按日期分组展示活动
- 统计每日学习时长
- 统计练习和课程完成数
- 详细的活动记录列表

#### 2.2 获取今日学习摘要
```http
GET /api/v1/parent/children/{child_id}/today
Authorization: Bearer <token>
```

**功能**: 获取孩子今天的学习情况摘要

**响应示例**:
```json
{
  "child_id": 101,
  "date": "2025-01-15",
  "total_study_minutes": 120,
  "exercises_completed": 3,
  "lessons_completed": 2,
  "total_questions": 45,
  "correct_questions": 38,
  "accuracy": 84.44,
  "activities": [
    {
      "type": "exercise_complete",
      "subject": "数学",
      "started_at": "2025-01-15T10:00:00",
      "study_minutes": 30
    }
  ]
}
```

**特性**:
- 今日总学习时长
- 完成的练习和课程数
- 答题正确率统计
- 详细活动列表

---

### 3. 时间限制管理 (4个端点)

#### 3.1 创建时间限制规则
```http
POST /api/v1/parent/time-limits
Authorization: Bearer <token>
Content-Type: application/json

{
  "daily_minutes": 120,
  "weekdays_only": false,
  "start_time": "08:00",
  "end_time": "21:00",
  "allowed_apps": ["learning", "reading", "practice"],
  "applies_to": [101, 102]
}
```

**功能**: 为孩子设置使用时间限制

**字段说明**:
- `daily_minutes`: 每日使用时长限制（分钟，0-1440）
- `weekdays_only`: 是否仅在工作日使用
- `start_time`: 允许使用的开始时间（HH:MM格式）
- `end_time`: 允许使用的结束时间（HH:MM格式）
- `allowed_apps`: 允许使用的应用类型列表
- `applies_to`: 应用到此限制的孩子ID列表

#### 3.2 获取时间限制列表
```http
GET /api/v1/parent/time-limits
Authorization: Bearer <token>
```

**功能**: 获取家长创建的所有时间限制规则

#### 3.3 更新时间限制
```http
PUT /api/v1/parent/time-limits/{limit_id}
Authorization: Bearer <token>
Content-Type: application/json

{
  "daily_minutes": 90,
  "weekdays_only": true,
  "start_time": "09:00",
  "end_time": "20:00"
}
```

**功能**: 更新现有的时间限制规则

#### 3.4 删除时间限制
```http
DELETE /api/v1/parent/time-limits/{limit_id}
Authorization: Bearer <token>
```

**功能**: 删除时间限制规则

---

### 4. 学习报告 (2个端点)

#### 4.1 生成学习报告
```http
POST /api/v1/parent/reports
Authorization: Bearer <token>
Content-Type: application/json

{
  "child_id": 101,
  "report_type": "weekly",
  "start_date": "2025-01-01T00:00:00",
  "end_date": "2025-01-07T23:59:59"
}
```

**功能**: 为孩子生成学习报告（日报、周报、月报）

**报告类型**:
- `daily`: 日报
- `weekly`: 周报
- `monthly`: 月报

**响应示例**:
```json
{
  "id": 1,
  "parent_id": 1,
  "child_id": 101,
  "report_type": "weekly",
  "start_date": "2025-01-01T00:00:00",
  "end_date": "2025-01-07T23:59:59",
  "total_study_minutes": 480,
  "total_exercises": 25,
  "total_correct_rate": 85.5,
  "completed_lessons": 10,
  "active_days": 5,
  "subject_stats": [
    {
      "subject": "数学",
      "study_minutes": 180,
      "exercises": 12,
      "accuracy": 90.0
    },
    {
      "subject": "语文",
      "study_minutes": 120,
      "exercises": 8,
      "accuracy": 82.5
    }
  ],
  "suggestions": [
    "建议加强基础知识复习，重点关注错题本中的题目",
    "数学成绩优秀，继续保持",
    "建议增加语文学习时间"
  ],
  "generated_at": "2025-01-08T10:00:00"
}
```

**智能建议生成**:
- 基于正确率自动生成学习建议
- 分析学习时长是否合理
- 识别弱科并给出针对性建议
- 识别优势学科给予鼓励

#### 4.2 获取报告列表
```http
GET /api/v1/parent/reports?child_id=101&report_type=weekly&limit=20
Authorization: Bearer <token>
```

**功能**: 获取已生成的学习报告列表

**查询参数**:
- `child_id`: 按孩子ID过滤（可选）
- `report_type`: 按报告类型过滤（可选）
- `limit`: 返回记录数（默认20，最大100）

---

### 5. 学习目标管理 (4个端点)

#### 5.1 创建学习目标
```http
POST /api/v1/parent/goals
Authorization: Bearer <token>
Content-Type: application/json

{
  "child_id": 101,
  "subject": "数学",
  "target_score": 90,
  "target_minutes": 120,
  "deadline": "2025-12-31T23:59:59"
}
```

**功能**: 为孩子设置学习目标

**字段说明**:
- `target_score`: 目标分数（0-100）
- `target_minutes`: 目标学习分钟数
- `deadline`: 目标截止日期

#### 5.2 获取学习目标列表
```http
GET /api/v1/parent/goals?child_id=101&status=active
Authorization: Bearer <token>
```

**功能**: 获取孩子的学习目标列表

**查询参数**:
- `child_id`: 按孩子ID过滤（可选）
- `status`: 按状态过滤（active/completed/cancelled）

**响应示例**:
```json
[
  {
    "id": 1,
    "child_id": 101,
    "subject": "数学",
    "target_score": 90,
    "target_minutes": 120,
    "current_progress": 65.5,
    "status": "active",
    "created_at": "2025-01-01T00:00:00"
  }
]
```

#### 5.3 更新学习目标
```http
PUT /api/v1/parent/goals/{goal_id}
Authorization: Bearer <token>
Content-Type: application/json

{
  "target_score": 95,
  "deadline": "2025-12-31T23:59:59",
  "status": "active"
}
```

**功能**: 更新学习目标

#### 5.4 删除学习目标
```http
DELETE /api/v1/parent/goals/{goal_id}
Authorization: Bearer <token>
```

**功能**: 删除学习目标

---

### 6. 通知设置 (2个端点)

#### 6.1 获取通知设置
```http
GET /api/v1/parent/notifications?child_user_id=101
Authorization: Bearer <token>
```

**功能**: 获取家长的通知偏好设置

**查询参数**:
- `child_user_id`: 孩子用户ID（可选，用于获取特定孩子的通知设置）

**响应示例**:
```json
{
  "parent_id": 1,
  "child_user_id": 101,
  "enable_push": true,
  "enable_email": true,
  "enable_sms": false,
  "study_reminder": true,
  "homework_reminder": true,
  "achievement_reminder": true,
  "created_at": "2025-01-01T00:00:00",
  "updated_at": "2025-01-15T10:00:00"
}
```

#### 6.2 更新通知设置
```http
PUT /api/v1/parent/notifications
Authorization: Bearer <token>
Content-Type: application/json

{
  "enable_push": true,
  "enable_email": true,
  "enable_sms": false,
  "study_reminder": true,
  "homework_reminder": true,
  "achievement_reminder": true
}
```

**功能**: 更新通知偏好设置

**通知类型**:
- `study_reminder`: 学习提醒
- `homework_reminder`: 作业提醒
- `achievement_reminder`: 成就通知

---

## 数据模型

### 1. UserProfile（孩子档案）
```python
- id: 主键
- user_id: 用户ID
- real_name: 真实姓名
- grade: 年级（1-15）
- class_id: 班级ID
- school_id: 学校ID
- birthday: 生日
- gender: 性别
- interests: 兴趣爱好（JSON数组）
- weak_subjects: 弱项科目（JSON数组）
- avatar: 头像URL
- relationship: 与家长的关系
```

### 2. LearningReport（学习报告）
```python
- id: 主键
- parent_id: 家长ID
- child_id: 孩子ID
- report_type: 报告类型（daily/weekly/monthly）
- start_date: 开始日期
- end_date: 结束日期
- total_study_minutes: 总学习时长
- total_exercises: 总练习数
- total_correct_rate: 总正确率
- completed_lessons: 完成课程数
- active_days: 活跃天数
- subject_stats: 科目统计（JSON）
- suggestions: 学习建议（JSON数组）
```

### 3. TimeLimit（时间限制）
```python
- id: 主键
- user_id: 家长用户ID
- daily_minutes: 每日分钟限制
- weekdays_only: 仅工作日
- start_time: 开始时间（HH:MM）
- end_time: 结束时间（HH:MM）
- allowed_apps: 允许的应用（JSON）
- applies_to: 应用的孩子ID列表（JSON）
- is_active: 是否激活
```

### 4. StudyGoal（学习目标）
```python
- id: 主键
- child_id: 孩子ID
- subject: 科目
- name: 目标名称
- description: 目标描述
- target_score: 目标分数
- target_minutes: 目标分钟数
- deadline: 截止日期
- current_progress: 当前进度（0-100）
- current_score: 当前分数
- current_minutes: 当前学习分钟数
- status: 状态（active/completed/cancelled）
- reminder_enabled: 启用提醒
```

### 5. NotificationSettings（通知设置）
```python
- id: 主键
- parent_id: 家长ID
- child_user_id: 孩子用户ID（可选）
- enable_push: 启用推送
- enable_email: 启用邮件
- enable_sms: 启用短信
- study_reminder: 学习提醒
- homework_reminder: 作业提醒
- achievement_reminder: 成就提醒
- quiet_hours_start: 免打扰开始时间
- quiet_hours_end: 免打扰结束时间
- timezone: 时区
```

---

## 服务层架构

### ParentService
```python
- get_children(): 获取孩子列表
- add_child(): 添加孩子
- update_child_profile(): 更新孩子档案
- get_child_details(): 获取孩子详情
```

### TimeLimitService
```python
- create_limit(): 创建时间限制
- get_limits(): 获取时间限制列表
- update_limit(): 更新时间限制
- delete_limit(): 删除时间限制
```

### LearningReportService
```python
- generate_report(): 生成学习报告
  - 统计学习时长
  - 计算练习正确率
  - 分析科目表现
  - 生成智能建议
```

### StudyGoalService
```python
- create_goal(): 创建学习目标
- list_goals(): 获取目标列表
- update_goal(): 更新目标
- delete_goal(): 删除目标
```

### NotificationSettingsService
```python
- get_settings(): 获取通知设置
- update_settings(): 更新通知设置
```

---

## 权限控制

所有家长端API都需要：
1. **家长身份验证**: 通过JWT token验证家长身份
2. **亲子关系验证**: 确保家长有权访问指定孩子的数据
3. **访问控制**: 只能查看和管理自己孩子的数据

**权限验证逻辑**:
```python
# 检查亲子关系
relation = db.query(UserRelation).filter(
    UserRelation.parent_id == current_user.id,
    UserRelation.child_id == child_id
).first()

if not relation:
    raise HTTPException(
        status_code=status.HTTP_403_FORBIDDEN,
        detail="You don't have access to this child"
    )
```

---

## 特色功能

### 1. 智能学习建议

系统根据孩子的学习数据自动生成个性化建议：

**正确率分析**:
- 正确率 < 60%: "建议加强基础知识复习，重点关注错题本中的题目"
- 正确率 60-80%: "正确率尚可，建议继续练习以提高熟练度"
- 正确率 > 80%: "正确率优秀，继续保持"

**学习时长分析**:
- < 30分钟: "学习时间偏短，建议增加每日学习时长"
- 30-120分钟: "学习时间适中"
- > 120分钟: "学习时间较长，注意劳逸结合"

**弱科识别**:
- 自动识别正确率最低的科目
- 提供针对性建议

### 2. 实时活动监控

家长可以实时查看孩子的学习活动：
- 今日学习摘要
- 近N天活动记录
- 按日期分组展示
- 详细的活动类型统计

### 3. 灵活的时间控制

支持多种时间限制策略：
- 每日总时长限制
- 工作日限制
- 时间段限制（起始-结束时间）
- 应用类型白名单
- 针对特定孩子的规则

### 4. 科目级别目标

可以为每个科目设置独立目标：
- 目标分数
- 目标学习时长
- 进度自动追踪
- 截止日期提醒

---

## API总览

| 模块 | 端点数 | 功能 |
|--------|---------|------|
| 孩子管理 | 5 | 增删改查、解除关联 |
| 实时监控 | 2 | 今日摘要、活动记录 |
| 时间限制 | 4 | 创建、查询、更新、删除 |
| 学习报告 | 2 | 生成报告、查询历史 |
| 学习目标 | 4 | 创建、查询、更新、删除 |
| 通知设置 | 2 | 获取设置、更新偏好 |
| **总计** | **17** | **完整的家长端功能** |

---

## 使用示例

### 完整流程示例

```python
# 1. 家长登录
POST /api/v1/auth/login
{
  "username": "parent1",
  "password": "password123"
}
# 获得 access_token

# 2. 查看孩子列表
GET /api/v1/parent/children
Authorization: Bearer <access_token>

# 3. 添加新孩子
POST /api/v1/parent/children
{
  "real_name": "张小明",
  "grade": 5,
  "relationship": "father"
}

# 4. 查看今日学习情况
GET /api/v1/parent/children/101/today

# 5. 设置时间限制
POST /api/v1/parent/time-limits
{
  "daily_minutes": 120,
  "start_time": "08:00",
  "end_time": "21:00",
  "applies_to": [101]
}

# 6. 生成周报
POST /api/v1/parent/reports
{
  "child_id": 101,
  "report_type": "weekly",
  "start_date": "2025-01-01",
  "end_date": "2025-01-07"
}

# 7. 设置学习目标
POST /api/v1/parent/goals
{
  "child_id": 101,
  "subject": "数学",
  "target_score": 90,
  "deadline": "2025-06-30"
}

# 8. 配置通知
PUT /api/v1/parent/notifications
{
  "enable_push": true,
  "study_reminder": true,
  "homework_reminder": true
}
```

---

## 状态码说明

- **200 OK**: 成功
- **400 Bad Request**: 请求参数错误
- **401 Unauthorized**: 未授权（token无效或过期）
- **403 Forbidden**: 无权限（不是孩子的家长）
- **404 Not Found**: 资源不存在
- **500 Internal Server Error**: 服务器错误

---

## 后续扩展建议

1. **推送通知集成**:
   - 集成Firebase Cloud Messaging (FCM)
   - 集成Apple Push Notification Service (APNS)
   - 微信/支付宝小程序推送

2. **报告导出**:
   - 生成PDF报告
   - 导出Excel数据
   - 邮件自动发送

3. **更多时间控制策略**:
   - 按周设置不同限制
   - 节假日特殊限制
   - 临时延长/缩短时间

4. **AI智能建议**:
   - 基于历史数据预测趋势
   - 个性化学习路径推荐
   - 家长教育建议

---

**生成日期**: 2025-01-15
**状态**: ✅ 已完成
**API版本**: v1
**文档版本**: 1.0
