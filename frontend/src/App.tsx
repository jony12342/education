import { Routes, Route } from 'react-router-dom';
import { StudentLayout } from '@/pages/student/StudentLayout';
import { ParentLayout } from '@/pages/parent/ParentLayout';
import { TeacherLayout } from '@/pages/teacher/TeacherLayout';
import Login from '@/pages/Login';
import Register from '@/pages/Register';
import StudentDashboard from '@/pages/student/Dashboard';
import StudentCourses from '@/pages/student/Courses';
import CourseDetail from '@/pages/student/CourseDetail';
import StudentPractice from '@/pages/student/Practice';
import StudentHomework from '@/pages/student/Homework';
import WrongQuestionsReview from '@/pages/student/WrongQuestions';
import StudentNotes from '@/pages/student/Notes';
import StudentAchievements from '@/pages/student/Achievements';
import StudentSettings from '@/pages/student/Settings';
import StudentAIChat from '@/pages/student/AIChat';
import ParentDashboard from '@/pages/parent/Dashboard';
import ParentMonitor from '@/pages/parent/Monitor';
import ParentReports from '@/pages/parent/Reports';
import ParentChildren from '@/pages/parent/Children';
import ParentTimeLimits from '@/pages/parent/TimeLimits';
import ParentGoals from '@/pages/parent/Goals';
import TeacherDashboard from '@/pages/teacher/Dashboard';
import TeacherClasses from '@/pages/teacher/Classes';
import TeacherHomework from '@/pages/teacher/Homework';
import TeacherStudents from '@/pages/teacher/Students';
import TeacherNotifications from '@/pages/teacher/Notifications';
import TeacherAnalytics from '@/pages/teacher/Analytics';
import AdminCourses from '@/pages/admin/Courses';
import AdminQuestions from '@/pages/admin/Questions';
import AdminKnowledgePoints from '@/pages/admin/KnowledgePoints';
import AdminQuestionBanks from '@/pages/admin/QuestionBanks';
import AdminExternalResources from '@/pages/admin/ExternalResources';

function App() {
  return (
    <Routes>
      {/* Public routes */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* Student routes */}
      <Route path="/student/*" element={<StudentLayout />}>
        <Route index element={<StudentDashboard />} />
        <Route path="courses" element={<StudentCourses />} />
        <Route path="courses/:courseId" element={<CourseDetail />} />
        <Route path="practice" element={<StudentPractice />} />
        <Route path="homework" element={<StudentHomework />} />
        <Route path="wrong-questions" element={<WrongQuestionsReview />} />
        <Route path="notes" element={<StudentNotes />} />
        <Route path="achievements" element={<StudentAchievements />} />
        <Route path="settings" element={<StudentSettings />} />
        <Route path="ai-chat" element={<StudentAIChat />} />
      </Route>

      {/* Parent routes */}
      <Route path="/parent/*" element={<ParentLayout />}>
        <Route index element={<ParentDashboard />} />
        <Route path="monitor" element={<ParentMonitor />} />
        <Route path="reports" element={<ParentReports />} />
        <Route path="children" element={<ParentChildren />} />
        <Route path="time-limits" element={<ParentTimeLimits />} />
        <Route path="goals" element={<ParentGoals />} />
        <Route path="settings" element={<div>设置 - Settings</div>} />
      </Route>

      {/* Teacher routes */}
      <Route path="/teacher/*" element={<TeacherLayout />}>
        <Route index element={<TeacherDashboard />} />
        <Route path="classes" element={<TeacherClasses />} />
        <Route path="homework" element={<TeacherHomework />} />
        <Route path="students" element={<TeacherStudents />} />
        <Route path="notifications" element={<TeacherNotifications />} />
        <Route path="statistics" element={<TeacherAnalytics />} />
      </Route>

      {/* Admin routes */}
      <Route path="/admin/courses" element={<AdminCourses />} />
      <Route path="/admin/questions" element={<AdminQuestions />} />
      <Route path="/admin/knowledge-points" element={<AdminKnowledgePoints />} />
      <Route path="/admin/question-banks" element={<AdminQuestionBanks />} />
      <Route path="/admin/external-resources" element={<AdminExternalResources />} />

      {/* Default route */}
      <Route
        path="/"
        element={<div>欢迎页面 - Welcome</div>}
      />
    </Routes>
  );
}

export default App;
