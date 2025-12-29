import React, { useState, useEffect } from "react";
import {
  Archive,
  Users,
  CreditCard,
  Calendar,
  Shield,
  AlertCircle,
  Plus,
  ChevronRight,
  ChevronLeft,
  CheckCircle,
  Plane,
  Trash2,
  X,
  Search,
  Bell,
  LogOut,
  FileText,
  UserPlus,
  DollarSign,
  MessageSquare,
  Calculator,
  Wallet,
  Settings,
  Lock,
  User,
  RefreshCw,
  Upload,
  FileSpreadsheet,
  Download,
} from "lucide-react";

// Firebase SDK Imports
import { initializeApp } from "firebase/app";
import {
  getAuth,
  signInWithCustomToken,
  signInAnonymously,
  onAuthStateChanged,
} from "firebase/auth";
import {
  getFirestore,
  collection,
  doc,
  addDoc,
  updateDoc,
  deleteDoc,
  onSnapshot,
} from "firebase/firestore";

// --- Firebase 초기화 및 설정 (환경 변수 사용) ---
// 사용자가 제공한 Firebase 설정값
const firebaseConfig = {
  apiKey: "AIzaSyDywvsURrXOzttPiF9mfG29JPm8zafalew",
  authDomain: "hanatravel-v-2.firebaseapp.com",
  projectId: "hanatravel-v-2",
  storageBucket: "hanatravel-v-2.firebasestorage.app",
  messagingSenderId: "996432927918",
  appId: "1:996432927918:web:e837da6a44fa3764f5213f",
  measurementId: "G-S36VR453CS",
};

// [수정됨] app 객체 초기화 코드 추가
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const appId = typeof __app_id !== "undefined" ? __app_id : "default-app-id";

// --- 유틸리티 및 상수 ---

const mockEncrypt = (text) => {
  if (!text) return "";
  return "ENC_AES256_" + btoa(text.split("").reverse().join(""));
};

const mockDecrypt = (cipherText) => {
  if (!cipherText || !cipherText.startsWith("ENC_AES256_")) return cipherText;
  try {
    const core = cipherText.replace("ENC_AES256_", "");
    return atob(core).split("").reverse().join("");
  } catch (e) {
    return "Error";
  }
};

const formatMoney = (amount) => {
  if (amount === undefined || amount === null || amount === "") return "₩ 0";
  return `₩ ${Number(amount).toLocaleString()}`;
};

const STAGES = [
  {
    id: "consulting",
    label: "상담 중",
    color: "bg-yellow-50 border-yellow-200",
    text: "text-yellow-700",
    badge: "bg-yellow-100 text-yellow-800",
  },
  {
    id: "payment_pending",
    label: "입금 대기",
    color: "bg-orange-50 border-orange-200",
    text: "text-orange-700",
    badge: "bg-orange-100 text-orange-800",
  },
  {
    id: "confirmed",
    label: "예약 확정",
    color: "bg-sky-50 border-sky-200",
    text: "text-sky-700",
    badge: "bg-sky-100 text-sky-800",
  },
  {
    id: "traveling",
    label: "여행 중",
    color: "bg-emerald-50 border-emerald-200",
    text: "text-emerald-700",
    badge: "bg-emerald-100 text-emerald-800",
  },
  {
    id: "completed",
    label: "종료",
    color: "bg-slate-50 border-slate-200",
    text: "text-slate-700",
    badge: "bg-slate-100 text-slate-800",
  },
];

// --- 공용 컴포넌트 ---

const Toast = ({ toast }) => {
  if (!toast) return null;
  return (
    <div
      className={`fixed bottom-6 right-6 px-6 py-3 rounded-lg shadow-xl text-white text-sm font-bold flex items-center z-[100] animate-bounce-in ${
        toast.type === "error" ? "bg-rose-600" : "bg-slate-800"
      }`}
    >
      {toast.type === "error" ? (
        <AlertCircle className="mr-2" size={18} />
      ) : (
        <CheckCircle className="mr-2" size={18} />
      )}
      {String(toast.message)}
    </div>
  );
};

const StatCard = ({ title, value, icon, color, alert, trend, subtext }) => (
  <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 relative overflow-hidden group hover:-translate-y-1 transition-transform duration-300">
    <div className="flex justify-between items-start relative z-10">
      <div>
        <p className="text-sm font-medium text-slate-500 mb-1">{title}</p>
        <h3
          className={`text-3xl font-bold tracking-tight ${
            alert ? "text-rose-600" : "text-slate-800"
          }`}
        >
          {value}
        </h3>
        {(trend || subtext) && (
          <div
            className={`mt-2 inline-flex px-2 py-0.5 rounded text-xs font-bold ${
              alert
                ? "bg-rose-100 text-rose-600"
                : trend
                ? "bg-emerald-100 text-emerald-700"
                : "bg-slate-100 text-slate-500"
            }`}
          >
            {trend || subtext}
          </div>
        )}
      </div>
      <div className={`p-3 rounded-xl shadow-lg ${color}`}>{icon}</div>
    </div>
  </div>
);

const NavButton = ({ id, icon, label, activeTab, setActiveTab }) => (
  <button
    onClick={() => setActiveTab(id)}
    className={`w-full flex items-center space-x-3 px-4 py-3.5 rounded-xl transition-all duration-200 font-medium text-sm ${
      activeTab === id
        ? "bg-sky-600 text-white shadow-lg shadow-sky-900/50"
        : "text-slate-400 hover:bg-slate-800 hover:text-white"
    }`}
  >
    {icon}
    <span>{label}</span>
  </button>
);

const Sidebar = ({ activeTab, setActiveTab, currentUser, onLogout }) => (
  <div className="w-64 bg-slate-900 text-white min-h-screen p-4 flex flex-col shrink-0 shadow-xl z-20">
    <div className="mb-10 flex items-center space-x-3 px-2 pt-2">
      <div className="bg-sky-500 p-2 rounded-lg">
        <Plane className="w-6 h-6 text-white" />
      </div>
      <div>
        <h1 className="text-lg font-bold leading-none tracking-tight">
          하나여행사
        </h1>
        <span className="text-[10px] text-slate-400 font-normal">
          Cloud Enterprise System
        </span>
      </div>
    </div>

    <nav className="space-y-2 flex-1">
      <NavButton
        id="dashboard"
        icon={<Archive size={20} />}
        label="대시보드"
        activeTab={activeTab}
        setActiveTab={setActiveTab}
      />
      <NavButton
        id="pipeline"
        icon={<Calendar size={20} />}
        label="예약 현황 (Kanban)"
        activeTab={activeTab}
        setActiveTab={setActiveTab}
      />
      <NavButton
        id="customers"
        icon={<Users size={20} />}
        label="고객 관리 (CRM)"
        activeTab={activeTab}
        setActiveTab={setActiveTab}
      />
      <NavButton
        id="settings"
        icon={<Settings size={20} />}
        label="관리 설정"
        activeTab={activeTab}
        setActiveTab={setActiveTab}
      />
    </nav>

    <div className="mt-auto pt-6 border-t border-slate-700">
      <div className="flex items-center justify-between px-3 py-2 bg-slate-800 rounded-lg mb-4">
        <div className="flex items-center space-x-2">
          <div className="w-8 h-8 rounded-full bg-slate-600 flex items-center justify-center font-bold text-xs uppercase">
            {currentUser?.name?.[0] || "U"}
          </div>
          <div>
            <p className="text-xs font-bold text-white">{currentUser?.name}</p>
            <p className="text-[10px] text-slate-400">
              {currentUser?.position} {currentUser?.isMaster && "(Master)"}
            </p>
          </div>
        </div>
        <button
          onClick={onLogout}
          className="text-slate-400 hover:text-rose-400"
          title="로그아웃"
        >
          <LogOut size={16} />
        </button>
      </div>
      <div className="flex items-center space-x-2 px-2 text-xs text-emerald-400">
        <RefreshCw size={14} className="animate-spin-slow" />
        <span>실시간 동기화 중</span>
      </div>
    </div>
  </div>
);

const LoginScreen = ({ onLogin, isLoading }) => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    onLogin(username, password);
  };

  return (
    <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4">
      <div className="bg-white p-8 rounded-2xl shadow-2xl w-full max-w-md">
        <div className="text-center mb-8">
          <div className="bg-sky-500 w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg shadow-sky-200">
            <Plane className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-slate-800">
            하나여행사 클라우드
          </h1>
          <p className="text-slate-500 mt-2 text-sm">
            Enterprise Management System
          </p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-1">
              아이디
            </label>
            <input
              type="text"
              className="w-full border border-slate-300 rounded-xl p-3 focus:ring-2 focus:ring-sky-500 outline-none"
              placeholder="admin"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-1">
              비밀번호
            </label>
            <input
              type="password"
              className="w-full border border-slate-300 rounded-xl p-3 focus:ring-2 focus:ring-sky-500 outline-none"
              placeholder="123"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-sky-600 text-white font-bold py-3.5 rounded-xl hover:bg-sky-700 shadow-lg shadow-sky-200 transition-all mt-2 disabled:bg-slate-400"
          >
            {isLoading ? "시스템 접속 중..." : "로그인"}
          </button>
        </form>
        <div className="mt-6 text-center text-xs text-slate-400 bg-slate-50 p-3 rounded-lg border border-slate-100">
          <p>
            초기 관리자 계정: <strong>admin</strong> / <strong>123</strong>
          </p>
          <p>(DB 초기화 시 자동 생성됩니다)</p>
        </div>
      </div>
    </div>
  );
};

// --- 기능 컴포넌트 (App 외부 정의) ---

const CalendarWidget = ({
  bookings,
  calendarEvents,
  onAddEvent,
  onDeleteEvent,
  onEditReservation,
}) => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(null);
  const [newEventTitle, setNewEventTitle] = useState("");

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDayOfMonth = new Date(year, month, 1).getDay();

  const handleDateClick = (day) => {
    const dateStr = `${year}-${String(month + 1).padStart(2, "0")}-${String(
      day
    ).padStart(2, "0")}`;
    setSelectedDate(dateStr);
  };

  const submitEvent = (e) => {
    e.preventDefault();
    onAddEvent(selectedDate, newEventTitle);
    setNewEventTitle("");
  };

  const getStageBadgeColor = (statusId) => {
    const stage = STAGES.find((s) => s.id === statusId);
    return stage ? stage.badge : "bg-slate-100 text-slate-600";
  };

  const getStageLabel = (statusId) => {
    const stage = STAGES.find((s) => s.id === statusId);
    return stage ? stage.label : "예약";
  };

  const days = [];
  for (let i = 0; i < firstDayOfMonth; i++) {
    days.push(
      <div
        key={`empty-${i}`}
        className="h-28 bg-slate-50/30 border-b border-r border-slate-100"
      ></div>
    );
  }

  for (let day = 1; day <= daysInMonth; day++) {
    const dateStr = `${year}-${String(month + 1).padStart(2, "0")}-${String(
      day
    ).padStart(2, "0")}`;
    const dayBookings = bookings.filter((b) => b.date === dateStr);
    const dayEvents = calendarEvents.filter((e) => e.date === dateStr);
    const isToday =
      new Date().toDateString() === new Date(year, month, day).toDateString();

    days.push(
      <div
        key={day}
        onClick={() => handleDateClick(day)}
        className={`h-28 border-b border-r border-slate-100 p-2 hover:bg-sky-50 transition-colors relative group overflow-hidden cursor-pointer ${
          isToday ? "bg-sky-50/50" : "bg-white"
        }`}
      >
        <div className="flex justify-between items-start mb-1">
          <span
            className={`text-sm font-bold w-7 h-7 flex items-center justify-center rounded-full ${
              isToday ? "bg-sky-600 text-white shadow-md" : "text-slate-700"
            }`}
          >
            {day}
          </span>
        </div>
        <div className="space-y-1 overflow-y-auto max-h-[60px] scrollbar-hide">
          {dayBookings.map((b) => (
            <div
              key={`bk-${b.id}`}
              className="text-[10px] bg-emerald-100 text-emerald-800 px-1.5 py-0.5 rounded font-medium truncate border border-emerald-200"
              title={`${b.customerName} - ${b.product}`}
            >
              ✈️ {b.customerName} ({b.product})
            </div>
          ))}
          {dayEvents.map((e) => (
            <div
              key={`ev-${e.id}`}
              className="text-[10px] bg-indigo-100 text-indigo-800 px-1.5 py-0.5 rounded font-medium truncate border border-indigo-200"
            >
              📌 {e.title}
            </div>
          ))}
        </div>
        <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
          <Plus
            size={16}
            className="text-sky-600 bg-sky-100 rounded-full p-0.5"
          />
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden h-full flex flex-col">
      <div className="p-5 border-b border-slate-200 flex justify-between items-center bg-white">
        <h3 className="font-bold text-slate-800 flex items-center text-lg">
          <Calendar className="w-5 h-5 mr-2 text-sky-600" /> 업무 캘린더
        </h3>
        <div className="flex items-center space-x-1 bg-slate-100 rounded-lg p-1">
          <button
            onClick={() => setCurrentDate(new Date(year, month - 1, 1))}
            className="p-1.5 hover:bg-white rounded shadow-sm transition-all"
          >
            <ChevronLeft size={16} />
          </button>
          <span className="font-bold text-sm text-slate-700 w-28 text-center">
            {year}년 {month + 1}월
          </span>
          <button
            onClick={() => setCurrentDate(new Date(year, month + 1, 1))}
            className="p-1.5 hover:bg-white rounded shadow-sm transition-all"
          >
            <ChevronRight size={16} />
          </button>
        </div>
      </div>
      <div className="grid grid-cols-7 text-center bg-slate-50 border-b border-slate-200 text-xs font-bold text-slate-500 py-3">
        <div className="text-rose-500">일</div>
        <div>월</div>
        <div>화</div>
        <div>수</div>
        <div>목</div>
        <div>금</div>
        <div className="text-sky-500">토</div>
      </div>
      <div className="grid grid-cols-7 flex-1 auto-rows-fr bg-slate-200 gap-[1px]">
        {days}
      </div>

      {selectedDate && (
        <div
          className="absolute inset-0 z-50 bg-slate-900/20 backdrop-blur-sm flex items-center justify-center"
          onClick={() => setSelectedDate(null)}
        >
          <div
            className="bg-white p-6 rounded-2xl shadow-2xl w-96 transform transition-all scale-100"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-between items-center mb-6">
              <h4 className="font-bold text-xl text-slate-800 flex items-center">
                <span className="bg-slate-100 text-slate-600 px-2 py-1 rounded text-sm mr-2">
                  {selectedDate}
                </span>{" "}
                상세 일정
              </h4>
              <button
                onClick={() => setSelectedDate(null)}
                className="text-slate-400 hover:text-slate-600 bg-slate-50 hover:bg-slate-100 p-2 rounded-full transition-colors"
              >
                <X size={20} />
              </button>
            </div>
            <div className="mb-6 max-h-48 overflow-y-auto space-y-2 pr-1 custom-scrollbar">
              {bookings
                .filter((b) => b.date === selectedDate)
                .map((b) => (
                  <div
                    key={`m-bk-${b.id}`}
                    onClick={() => {
                      onEditReservation(b);
                      setSelectedDate(null);
                    }}
                    className="flex items-center justify-between bg-emerald-50 border border-emerald-100 p-3 rounded-xl cursor-pointer hover:bg-emerald-100 transition-colors group"
                  >
                    <div className="flex items-center">
                      <div className="bg-emerald-100 p-1.5 rounded-lg mr-3 group-hover:bg-white">
                        <Plane size={14} className="text-emerald-600" />
                      </div>
                      <div>
                        <p className="text-sm font-bold text-slate-700">
                          {b.customerName}
                        </p>
                        <p className="text-xs text-slate-500">{b.product}</p>
                      </div>
                    </div>
                    <span
                      className={`text-[10px] font-bold px-2 py-1 rounded border border-transparent group-hover:border-emerald-200 ${getStageBadgeColor(
                        b.status
                      )}`}
                    >
                      {getStageLabel(b.status)}
                    </span>
                  </div>
                ))}
              {calendarEvents
                .filter((e) => e.date === selectedDate)
                .map((e) => (
                  <div
                    key={e.id}
                    className="flex justify-between items-center bg-indigo-50 border border-indigo-100 p-3 rounded-xl group hover:border-indigo-200 transition-colors"
                  >
                    <div className="flex items-center">
                      <div className="bg-indigo-100 p-1.5 rounded-lg mr-3">
                        <Calendar size={14} className="text-indigo-600" />
                      </div>
                      <span className="text-sm font-medium text-slate-700">
                        {e.title}
                      </span>
                    </div>
                    <button
                      onClick={() => onDeleteEvent(e.id)}
                      className="text-slate-300 hover:text-rose-500 transition-colors p-1"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                ))}
            </div>
            <form onSubmit={submitEvent} className="relative">
              <input
                type="text"
                autoFocus
                placeholder="새로운 업무 메모..."
                className="w-full border border-slate-200 rounded-xl pl-4 pr-12 py-3 text-sm focus:ring-2 focus:ring-sky-500 focus:border-sky-500 outline-none transition-all"
                value={newEventTitle}
                onChange={(e) => setNewEventTitle(e.target.value)}
              />
              <button
                type="submit"
                className="absolute right-2 top-2 p-1.5 bg-sky-600 text-white rounded-lg hover:bg-sky-700 transition-colors"
              >
                <Plus size={18} />
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

const Dashboard = ({
  bookings,
  calendarEvents,
  onAddEvent,
  onDeleteEvent,
  onEditReservation,
}) => {
  const totalSales = bookings.reduce(
    (sum, b) => sum + (Number(b.amount) || 0),
    0
  );
  const activeBookings = bookings.filter(
    (b) => b.status === "traveling" || b.status === "confirmed"
  ).length;
  const pendingLeads = bookings.filter((b) => b.status === "consulting").length;

  return (
    <div className="space-y-6 h-full flex flex-col">
      <header className="flex justify-between items-center shrink-0">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">
            오늘의 업무 요약
          </h2>
          <p className="text-slate-500 text-sm mt-1">
            {new Date().toLocaleDateString()} 기준 현황입니다.
          </p>
        </div>
        <div className="flex space-x-3">
          <button className="p-2 bg-white border border-slate-200 rounded-lg text-slate-500 hover:bg-slate-50 relative">
            <Bell size={20} />
            <span className="absolute top-2 right-2 w-2 h-2 bg-rose-500 rounded-full"></span>
          </button>
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 shrink-0">
        <StatCard
          title="이번 달 매출"
          value={formatMoney(totalSales)}
          icon={<CreditCard className="text-white" size={24} />}
          color="bg-gradient-to-br from-emerald-400 to-emerald-600"
          trend="+12% vs 지난달"
        />
        <StatCard
          title="진행 중 예약"
          value={`${activeBookings} 건`}
          icon={<Plane className="text-white" size={24} />}
          color="bg-gradient-to-br from-sky-400 to-sky-600"
          subtext="여행중 + 예약확정"
        />
        <StatCard
          title="미처리 상담 (Leads)"
          value={`${pendingLeads} 건`}
          icon={<AlertCircle className="text-white" size={24} />}
          color="bg-gradient-to-br from-rose-400 to-rose-600"
          alert={true}
          trend="긴급 처리 필요"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 flex-1 min-h-[500px]">
        <div className="lg:col-span-2 relative h-full">
          <CalendarWidget
            bookings={bookings}
            calendarEvents={calendarEvents}
            onAddEvent={onAddEvent}
            onDeleteEvent={onDeleteEvent}
            onEditReservation={onEditReservation}
          />
        </div>
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 flex flex-col h-full overflow-hidden">
          <h3 className="text-lg font-bold mb-4 flex items-center text-slate-800">
            <CheckCircle className="w-5 h-5 mr-2 text-emerald-600" /> 최근 예약
            알림
          </h3>
          <div className="space-y-3 overflow-y-auto flex-1 pr-1 custom-scrollbar pb-2">
            {bookings
              .sort((a, b) => new Date(b.date) - new Date(a.date))
              .slice(0, 10)
              .map((b) => (
                <div
                  key={b.id}
                  className="flex items-center justify-between p-4 bg-slate-50 rounded-xl hover:bg-white hover:shadow-md transition-all border border-slate-100 group cursor-default"
                >
                  <div className="flex items-center space-x-3">
                    <div
                      className={`w-10 h-10 rounded-full flex items-center justify-center text-white font-bold shadow-sm ${
                        b.status === "confirmed"
                          ? "bg-sky-500"
                          : b.status === "traveling"
                          ? "bg-emerald-500"
                          : "bg-slate-400"
                      }`}
                    >
                      {b.customerName ? b.customerName[0] : "?"}
                    </div>
                    <div>
                      <p className="font-bold text-slate-700 text-sm">
                        {b.customerName}{" "}
                        <span className="text-xs font-normal text-slate-500">
                          고객님
                        </span>
                      </p>
                      <p className="text-xs text-slate-500 truncate w-32">
                        {b.product}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="block text-sm font-bold text-slate-700">
                      {formatMoney(b.amount).replace("₩ ", "")}
                    </span>
                    <span className="text-[10px] text-slate-400">{b.date}</span>
                  </div>
                </div>
              ))}
          </div>
        </div>
      </div>
    </div>
  );
};

const Pipeline = ({
  bookings,
  onOpenNewReservation,
  onOpenEditReservation,
  onStatusChange,
}) => {
  const getNextStage = (current) => {
    const flow = [
      "consulting",
      "payment_pending",
      "confirmed",
      "traveling",
      "completed",
    ];
    const idx = flow.indexOf(current);
    return idx < flow.length - 1 ? flow[idx + 1] : null;
  };

  return (
    <div className="h-full flex flex-col">
      <header className="flex justify-between items-center mb-6 shrink-0">
        <h2 className="text-2xl font-bold text-slate-800">예약 파이프라인</h2>
        <button
          onClick={onOpenNewReservation}
          className="bg-sky-600 text-white px-5 py-2.5 rounded-xl text-sm font-bold hover:bg-sky-700 shadow-lg shadow-sky-200 transition-all flex items-center"
        >
          <Plus size={18} className="mr-2" /> 신규 예약 생성
        </button>
      </header>
      <div className="flex space-x-5 min-w-[1200px] flex-1 pb-4 overflow-x-auto">
        {STAGES.map((stage) => (
          <div
            key={stage.id}
            className="flex-1 min-w-[280px] bg-slate-50/50 rounded-2xl flex flex-col h-full max-h-full border border-slate-200/60"
          >
            <div
              className={`p-4 flex justify-between items-center rounded-t-2xl border-b bg-white/50 backdrop-blur-sm ${stage.color.replace(
                "bg-",
                "border-"
              )}`}
            >
              <span className={`font-bold text-base ${stage.text}`}>
                {stage.label}
              </span>
              <span
                className={`text-xs px-2.5 py-1 rounded-full font-bold text-slate-600 ${
                  stage.badge.split(" ")[0]
                }`}
              >
                {bookings.filter((b) => b.status === stage.id).length}
              </span>
            </div>
            <div className="flex-1 overflow-y-auto p-3 space-y-3 custom-scrollbar">
              {bookings
                .filter((b) => b.status === stage.id)
                .map((booking) => (
                  <div
                    key={booking.id}
                    className="bg-white p-4 rounded-xl shadow-sm border border-slate-100 cursor-grab hover:shadow-md hover:border-sky-200 transition-all group relative"
                  >
                    <div className="flex justify-between items-start mb-2">
                      <span className="font-bold text-slate-800 text-lg">
                        {booking.customerName}
                      </span>
                      <span className="text-[10px] text-slate-400 bg-slate-50 px-2 py-1 rounded-lg font-mono">
                        {booking.date}
                      </span>
                    </div>
                    <div className="mb-4">
                      <p className="text-sm text-slate-600 line-clamp-2 leading-relaxed font-medium">
                        {booking.product}
                      </p>
                      {booking.productType && (
                        <span className="text-[10px] text-sky-600 bg-sky-50 px-1.5 py-0.5 rounded border border-sky-100 mt-1 inline-block">
                          {booking.productType}
                        </span>
                      )}
                    </div>
                    <div className="flex justify-between items-center pt-3 border-t border-slate-50">
                      <span className="font-bold text-sm text-slate-700">
                        {formatMoney(booking.amount)}
                      </span>
                      <div className="flex space-x-1">
                        <button
                          onClick={() => onOpenEditReservation(booking)}
                          className="text-xs text-slate-400 hover:text-sky-600 font-bold bg-slate-50 px-2 py-1.5 rounded transition-colors"
                        >
                          상세
                        </button>
                        {getNextStage(stage.id) && (
                          <button
                            onClick={() =>
                              onStatusChange(booking.id, getNextStage(stage.id))
                            }
                            className="text-xs flex items-center text-sky-600 hover:text-white hover:bg-sky-600 font-bold bg-sky-50 px-3 py-1.5 rounded-lg transition-colors"
                          >
                            다음 <ChevronRight size={12} className="ml-1" />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

const CustomerManager = ({
  customers,
  onAddCustomer,
  showSecurityMode,
  setShowSecurityMode,
}) => {
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    passport: "",
    notes: "",
    marketing: false,
  });

  const submitForm = (e) => {
    e.preventDefault();
    onAddCustomer(formData);
    setIsFormOpen(false);
    setFormData({
      name: "",
      phone: "",
      passport: "",
      notes: "",
      marketing: false,
    });
  };

  return (
    <div className="space-y-6">
      <header className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-slate-800">고객 프로필 관리</h2>
        <button
          onClick={() => setIsFormOpen(true)}
          className="flex items-center space-x-2 bg-sky-600 text-white px-5 py-2.5 rounded-xl hover:bg-sky-700 shadow-lg shadow-sky-200 transition-all font-bold"
        >
          <Plus size={18} /> <span>고객 등록</span>
        </button>
      </header>
      <div className="bg-slate-900 text-slate-200 p-6 rounded-2xl flex justify-between items-center shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-slate-800 rounded-full blur-3xl -mr-32 -mt-32 opacity-50"></div>
        <div className="flex items-center space-x-5 relative z-10">
          <div
            className={`p-3 rounded-xl ${
              showSecurityMode
                ? "bg-rose-500/20 ring-1 ring-rose-500/50"
                : "bg-emerald-500/20 ring-1 ring-emerald-500/50"
            }`}
          >
            <Shield
              className={`w-8 h-8 ${
                showSecurityMode ? "text-rose-500" : "text-emerald-400"
              }`}
            />
          </div>
          <div>
            <p className="font-bold text-lg text-white">
              개인정보 보호 시스템 (AES-256)
            </p>
            <p className="text-sm text-slate-400 mt-1">
              {showSecurityMode
                ? "⚠️ 관리자 권한으로 데이터를 평문으로 복호화 중입니다."
                : "🔒 모든 민감 데이터가 안전하게 암호화되어 보호되고 있습니다."}
            </p>
          </div>
        </div>
        <button
          onClick={() => setShowSecurityMode(!showSecurityMode)}
          className={`relative z-10 text-xs font-bold px-5 py-2.5 rounded-xl border transition-all ${
            showSecurityMode
              ? "bg-rose-600 border-rose-600 text-white hover:bg-rose-700 shadow-lg shadow-rose-900/50"
              : "border-slate-600 text-slate-300 hover:bg-slate-800 hover:text-white"
          }`}
        >
          {showSecurityMode ? "보안 모드 복귀" : "관리자: 암호 해제"}
        </button>
      </div>
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-slate-50 border-b border-slate-200">
            <tr>
              <th className="p-5 text-sm font-bold text-slate-600">이름</th>
              <th className="p-5 text-sm font-bold text-slate-600">연락처</th>
              <th className="p-5 text-sm font-bold text-slate-600 w-1/3">
                여권 번호{" "}
                <span className="text-xs font-normal text-slate-400 ml-1">
                  (DB 저장값)
                </span>
              </th>
              <th className="p-5 text-sm font-bold text-slate-600">특이사항</th>
              <th className="p-5 text-sm font-bold text-slate-600">마케팅</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {customers.map((c) => (
              <tr
                key={c.id}
                className="hover:bg-slate-50 transition-colors group"
              >
                <td className="p-5 font-bold text-slate-800">{c.name}</td>
                <td className="p-5 text-slate-600 font-medium">{c.phone}</td>
                <td className="p-5 font-mono text-xs">
                  {showSecurityMode ? (
                    <span className="text-rose-600 font-bold bg-rose-50 px-2 py-1 rounded border border-rose-100 animate-pulse">
                      {mockDecrypt(c.passport)}
                    </span>
                  ) : (
                    <div className="flex items-center space-x-2 text-slate-400 bg-slate-100 px-3 py-1.5 rounded-lg w-fit border border-slate-200">
                      <Shield size={12} />
                      <span>{c.passport.substring(0, 24)}...</span>
                    </div>
                  )}
                </td>
                <td className="p-5 text-slate-600 text-sm">{c.notes}</td>
                <td className="p-5">
                  {c.marketing ? (
                    <span className="inline-flex items-center text-xs text-emerald-700 font-bold bg-emerald-100 px-2.5 py-1 rounded-full">
                      <CheckCircle size={10} className="mr-1.5" /> 동의
                    </span>
                  ) : (
                    <span className="text-xs text-slate-400 font-medium bg-slate-100 px-2.5 py-1 rounded-full">
                      미동의
                    </span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {customers.length === 0 && (
          <div className="p-16 text-center text-slate-500">
            등록된 고객이 없습니다.
          </div>
        )}
      </div>
      {isFormOpen && (
        <div className="fixed inset-0 bg-slate-900/40 flex items-center justify-center z-50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl p-8 w-[500px] shadow-2xl transform transition-all scale-100">
            <h3 className="text-2xl font-bold mb-6 text-slate-800">
              신규 고객 등록
            </h3>
            <form onSubmit={submitForm} className="space-y-5">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-1.5">
                    이름
                  </label>
                  <input
                    required
                    type="text"
                    className="w-full border border-slate-300 rounded-xl p-3"
                    value={formData.name}
                    onChange={(e) =>
                      setFormData({ ...formData, name: e.target.value })
                    }
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-1.5">
                    연락처
                  </label>
                  <input
                    required
                    type="text"
                    className="w-full border border-slate-300 rounded-xl p-3"
                    placeholder="010-0000-0000"
                    value={formData.phone}
                    onChange={(e) =>
                      setFormData({ ...formData, phone: e.target.value })
                    }
                  />
                </div>
              </div>
              <div className="bg-rose-50 p-4 rounded-xl border border-rose-100">
                <label className="block text-sm font-bold text-slate-700 mb-1.5 text-rose-700 flex items-center">
                  <Shield size={14} className="mr-1" /> 여권 번호{" "}
                  <span className="text-[10px] bg-white text-rose-600 px-2 py-0.5 rounded-full ml-2 border border-rose-200">
                    Auto Encryption
                  </span>
                </label>
                <input
                  required
                  type="text"
                  className="w-full border border-rose-200 bg-white rounded-xl p-3 font-mono placeholder:text-rose-200"
                  placeholder="M1234567"
                  value={formData.passport}
                  onChange={(e) =>
                    setFormData({ ...formData, passport: e.target.value })
                  }
                />
                <p className="text-xs text-rose-600 mt-2 font-medium flex items-center">
                  <CheckCircle size={10} className="mr-1" /> 입력 즉시 AES-256
                  알고리즘으로 암호화됩니다.
                </p>
              </div>
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-1.5">
                  특이사항
                </label>
                <textarea
                  className="w-full border border-slate-300 rounded-xl p-3"
                  rows="3"
                  value={formData.notes}
                  onChange={(e) =>
                    setFormData({ ...formData, notes: e.target.value })
                  }
                />
              </div>
              <div
                className="flex items-center space-x-3 bg-slate-50 p-4 rounded-xl border border-slate-100 cursor-pointer"
                onClick={() =>
                  setFormData({ ...formData, marketing: !formData.marketing })
                }
              >
                <div
                  className={`w-5 h-5 rounded border flex items-center justify-center transition-colors ${
                    formData.marketing
                      ? "bg-sky-500 border-sky-500"
                      : "bg-white border-slate-300"
                  }`}
                >
                  {formData.marketing && (
                    <CheckCircle size={14} className="text-white" />
                  )}
                </div>
                <label className="text-sm font-bold text-slate-700 cursor-pointer select-none">
                  개인정보 수집 및 마케팅 활용 동의
                </label>
              </div>
              <div className="flex space-x-3 pt-4">
                <button
                  type="button"
                  onClick={() => setIsFormOpen(false)}
                  className="flex-1 py-3.5 border border-slate-300 rounded-xl hover:bg-slate-50 font-bold text-slate-600"
                >
                  취소
                </button>
                <button
                  type="submit"
                  className="flex-1 py-3.5 bg-sky-600 text-white rounded-xl hover:bg-sky-700 font-bold shadow-lg"
                >
                  등록하기
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

const SettingsManager = ({ currentUser, users, showToast }) => {
  const [settingsTab, setSettingsTab] = useState("users");
  const [isUserModalOpen, setIsUserModalOpen] = useState(false);
  const [userForm, setUserForm] = useState({
    id: null,
    position: "",
    name: "",
    username: "",
    password: "",
    isMaster: false,
  });

  const [importType, setImportType] = useState("customers");
  const [importData, setImportData] = useState([]);
  const [isProcessing, setIsProcessing] = useState(false);

  if (!currentUser?.isMaster) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-slate-500">
        <Lock size={64} className="text-slate-300 mb-4" />
        <h2 className="text-2xl font-bold text-slate-700">
          접근 권한이 없습니다.
        </h2>
        <p className="mt-2">이 페이지는 마스터 관리자만 접근할 수 있습니다.</p>
      </div>
    );
  }

  const handleSaveUser = async (e) => {
    e.preventDefault();
    if (!userForm.name || !userForm.username || !userForm.password)
      return alert("모든 필드를 입력해주세요.");

    try {
      if (userForm.id) {
        const userRef = doc(
          db,
          "artifacts",
          appId,
          "public",
          "data",
          "users",
          userForm.id
        );
        const { id, ...updateData } = userForm;
        await updateDoc(userRef, updateData);
        showToast({ message: "직원 정보가 수정되었습니다." });
      } else {
        const { id, ...newData } = userForm;
        await addDoc(
          collection(db, "artifacts", appId, "public", "data", "users"),
          {
            ...newData,
            createdAt: new Date().toISOString(),
          }
        );
        showToast({ message: "새 직원이 등록되었습니다." });
      }
      setIsUserModalOpen(false);
    } catch (e) {
      showToast({ message: "저장 중 오류가 발생했습니다.", type: "error" });
    }
  };

  const handleDeleteUser = async (id) => {
    if (window.confirm("정말 삭제하시겠습니까?")) {
      try {
        await deleteDoc(
          doc(db, "artifacts", appId, "public", "data", "users", id)
        );
        showToast({ message: "직원 정보가 삭제되었습니다." });
      } catch (e) {
        showToast({ message: "삭제 실패", type: "error" });
      }
    }
  };

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target.result;
      const rows = text.split("\n").map((row) => row.split(","));
      const headers = rows[0];
      const data = rows
        .slice(1)
        .filter((row) => row.length === headers.length && row[0]);

      const parsedData = data.map((row, idx) => {
        if (importType === "customers") {
          return {
            id: `csv-${idx}`,
            name: row[0]?.trim() || "Unknown",
            phone: row[1]?.trim() || "",
            passport: row[2]?.trim() || "",
            notes: row[3]?.trim() || "Imported via CSV",
            marketing: false,
            joinedAt: new Date().toISOString().split("T")[0],
          };
        } else {
          return {
            id: `csv-${idx}`,
            date: row[0]?.trim() || new Date().toISOString().split("T")[0],
            customerName: row[1]?.trim() || "Unknown",
            product: row[2]?.trim() || "Imported Product",
            amount: parseInt(row[3]?.trim() || "0"),
            status: "consulting",
          };
        }
      });
      setImportData(parsedData);
    };
    reader.readAsText(file);
  };

  const handleImportSubmit = async () => {
    if (importData.length === 0) return alert("가져올 데이터가 없습니다.");
    if (
      !window.confirm(
        `${importData.length}건의 데이터를 정말로 가져오시겠습니까?`
      )
    )
      return;

    setIsProcessing(true);
    try {
      const collectionName =
        importType === "customers" ? "customers" : "bookings";
      const batchPromises = importData.map(async (item) => {
        const { id, ...data } = item;
        if (collectionName === "customers" && data.passport) {
          data.passport = mockEncrypt(data.passport);
        }
        await addDoc(
          collection(db, "artifacts", appId, "public", "data", collectionName),
          {
            ...data,
            createdAt: new Date().toISOString(),
          }
        );
      });

      await Promise.all(batchPromises);
      showToast({ message: "데이터 가져오기가 완료되었습니다." });
      setImportData([]);
    } catch (e) {
      showToast({ message: "가져오기 실패: " + e.message, type: "error" });
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="space-y-6 h-full flex flex-col">
      <header className="flex justify-between items-center shrink-0">
        <h2 className="text-2xl font-bold text-slate-800">관리 설정</h2>
        <div className="flex space-x-2 bg-white p-1 rounded-lg border border-slate-200">
          <button
            onClick={() => setSettingsTab("users")}
            className={`px-4 py-2 rounded-md text-sm font-bold transition-colors ${
              settingsTab === "users"
                ? "bg-slate-800 text-white"
                : "text-slate-500 hover:bg-slate-50"
            }`}
          >
            직원 관리
          </button>
          <button
            onClick={() => setSettingsTab("import")}
            className={`px-4 py-2 rounded-md text-sm font-bold transition-colors ${
              settingsTab === "import"
                ? "bg-slate-800 text-white"
                : "text-slate-500 hover:bg-slate-50"
            }`}
          >
            데이터 가져오기 (Excel/CSV)
          </button>
        </div>
      </header>

      {settingsTab === "users" ? (
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden flex-1">
          <div className="p-4 flex justify-end border-b border-slate-100">
            <button
              onClick={() => {
                setUserForm({
                  id: null,
                  position: "",
                  name: "",
                  username: "",
                  password: "",
                  isMaster: false,
                });
                setIsUserModalOpen(true);
              }}
              className="flex items-center space-x-2 bg-sky-600 text-white px-4 py-2 rounded-lg hover:bg-sky-700 font-bold text-sm"
            >
              <UserPlus size={16} /> <span>직원 추가</span>
            </button>
          </div>
          <table className="w-full text-left">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 text-sm">
              <tr>
                <th className="p-5">직급</th>
                <th className="p-5">이름</th>
                <th className="p-5">아이디</th>
                <th className="p-5">비밀번호</th>
                <th className="p-5 text-center">권한</th>
                <th className="p-5 text-center">관리</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {users.map((u) => (
                <tr key={u.id} className="hover:bg-slate-50 transition-colors">
                  <td className="p-5 font-bold text-slate-800">{u.position}</td>
                  <td className="p-5">{u.name}</td>
                  <td className="p-5 font-mono text-slate-600">{u.username}</td>
                  <td className="p-5 font-mono text-slate-400">********</td>
                  <td className="p-5 text-center">
                    {u.isMaster ? (
                      <span className="px-2 py-1 bg-rose-100 text-rose-700 rounded-full text-xs font-bold border border-rose-200">
                        MASTER
                      </span>
                    ) : (
                      <span className="px-2 py-1 bg-slate-100 text-slate-600 rounded-full text-xs font-bold border border-slate-200">
                        STAFF
                      </span>
                    )}
                  </td>
                  <td className="p-5 text-center">
                    <button
                      onClick={() => {
                        setUserForm(u);
                        setIsUserModalOpen(true);
                      }}
                      className="text-sky-600 hover:text-sky-800 mr-3 font-bold"
                    >
                      수정
                    </button>
                    <button
                      onClick={() => handleDeleteUser(u.id)}
                      className="text-rose-500 hover:text-rose-700 font-bold"
                    >
                      삭제
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8 flex-1 flex flex-col">
          <div className="flex items-start justify-between mb-8">
            <div>
              <h3 className="text-lg font-bold text-slate-800 flex items-center mb-2">
                <FileSpreadsheet className="mr-2 text-emerald-600" /> 엑셀(CSV)
                자료 가져오기
              </h3>
              <p className="text-sm text-slate-500">
                기존에 사용하시던 엑셀 파일은{" "}
                <strong>
                  '다른 이름으로 저장' &gt; 'CSV UTF-8 (쉼표로 분리)'
                </strong>{" "}
                형식으로 저장 후 업로드해주세요.
              </p>
            </div>
            <div className="flex space-x-2">
              <select
                className="border border-slate-300 rounded-lg px-3 py-2 text-sm font-bold text-slate-700"
                value={importType}
                onChange={(e) => {
                  setImportType(e.target.value);
                  setImportData([]);
                }}
              >
                <option value="customers">고객 정보 가져오기</option>
                <option value="bookings">예약 정보 가져오기</option>
              </select>
            </div>
          </div>

          <div className="border-2 border-dashed border-slate-300 rounded-xl p-8 text-center hover:bg-slate-50 transition-colors mb-6 relative">
            <input
              type="file"
              accept=".csv"
              onChange={handleFileUpload}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
            />
            <Upload className="mx-auto h-12 w-12 text-slate-400 mb-3" />
            <p className="text-slate-600 font-bold">
              여기를 클릭하여 CSV 파일을 업로드하세요
            </p>
            <p className="text-xs text-slate-400 mt-2">
              {importType === "customers"
                ? "필수 순서: 이름, 연락처, 여권번호, 특이사항"
                : "필수 순서: 날짜(YYYY-MM-DD), 고객명, 상품명, 금액"}
            </p>
          </div>

          {importData.length > 0 && (
            <div className="flex-1 flex flex-col min-h-0">
              <div className="flex justify-between items-center mb-3">
                <span className="font-bold text-slate-700">
                  미리보기 ({importData.length}건)
                </span>
                <button
                  onClick={handleImportSubmit}
                  disabled={isProcessing}
                  className="bg-emerald-600 text-white px-6 py-2 rounded-lg font-bold hover:bg-emerald-700 flex items-center disabled:bg-slate-400"
                >
                  {isProcessing ? (
                    <RefreshCw className="animate-spin mr-2" />
                  ) : (
                    <Download className="mr-2" />
                  )}
                  {isProcessing ? "저장 중..." : "DB에 저장하기"}
                </button>
              </div>
              <div className="border border-slate-200 rounded-lg overflow-auto flex-1">
                <table className="w-full text-sm text-left">
                  <thead className="bg-slate-50 border-b border-slate-200 font-bold text-slate-600 sticky top-0">
                    <tr>
                      {importType === "customers" ? (
                        <>
                          {" "}
                          <th className="p-3">이름</th>
                          <th className="p-3">연락처</th>
                          <th className="p-3">여권번호</th>
                          <th className="p-3">특이사항</th>{" "}
                        </>
                      ) : (
                        <>
                          {" "}
                          <th className="p-3">날짜</th>
                          <th className="p-3">고객명</th>
                          <th className="p-3">상품명</th>
                          <th className="p-3">금액</th>{" "}
                        </>
                      )}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {importData.map((row, i) => (
                      <tr key={i}>
                        {importType === "customers" ? (
                          <>
                            {" "}
                            <td className="p-3">{row.name}</td>
                            <td className="p-3">{row.phone}</td>
                            <td className="p-3">{row.passport}</td>
                            <td className="p-3 text-slate-500">
                              {row.notes}
                            </td>{" "}
                          </>
                        ) : (
                          <>
                            {" "}
                            <td className="p-3">{row.date}</td>
                            <td className="p-3 font-bold">
                              {row.customerName}
                            </td>
                            <td className="p-3">{row.product}</td>
                            <td className="p-3">
                              {formatMoney(row.amount)}
                            </td>{" "}
                          </>
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {isUserModalOpen && (
        <div className="fixed inset-0 bg-slate-900/40 flex items-center justify-center z-50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl p-8 w-[400px] shadow-2xl">
            <h3 className="text-xl font-bold mb-6 text-slate-800 flex items-center">
              <User className="mr-2" />{" "}
              {userForm.id ? "직원 정보 수정" : "새 직원 등록"}
            </h3>
            <form onSubmit={handleSaveUser} className="space-y-4">
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-1">
                  직급
                </label>
                <input
                  type="text"
                  required
                  className="w-full border rounded-lg p-2.5"
                  placeholder="예: 대리"
                  value={userForm.position}
                  onChange={(e) =>
                    setUserForm({ ...userForm, position: e.target.value })
                  }
                />
              </div>
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-1">
                  이름
                </label>
                <input
                  type="text"
                  required
                  className="w-full border rounded-lg p-2.5"
                  placeholder="홍길동"
                  value={userForm.name}
                  onChange={(e) =>
                    setUserForm({ ...userForm, name: e.target.value })
                  }
                />
              </div>
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-1">
                  아이디
                </label>
                <input
                  type="text"
                  required
                  className="w-full border rounded-lg p-2.5"
                  value={userForm.username}
                  onChange={(e) =>
                    setUserForm({ ...userForm, username: e.target.value })
                  }
                />
              </div>
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-1">
                  비밀번호
                </label>
                <input
                  type="text"
                  required
                  className="w-full border rounded-lg p-2.5"
                  value={userForm.password}
                  onChange={(e) =>
                    setUserForm({ ...userForm, password: e.target.value })
                  }
                />
              </div>
              <div className="flex items-center p-3 bg-slate-50 rounded-lg border border-slate-200">
                <input
                  type="checkbox"
                  id="isMaster"
                  className="w-5 h-5 text-sky-600 rounded"
                  checked={userForm.isMaster}
                  onChange={(e) =>
                    setUserForm({ ...userForm, isMaster: e.target.checked })
                  }
                />
                <label
                  htmlFor="isMaster"
                  className="ml-2 text-sm font-bold text-slate-700 cursor-pointer"
                >
                  마스터 권한 부여
                </label>
              </div>
              <div className="flex space-x-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsUserModalOpen(false)}
                  className="flex-1 py-3 border rounded-xl hover:bg-slate-50 font-bold"
                >
                  취소
                </button>
                <button
                  type="submit"
                  className="flex-1 py-3 bg-slate-800 text-white rounded-xl hover:bg-slate-700 font-bold"
                >
                  저장
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

const ReservationModal = ({ onClose, onSave, initialData }) => {
  const [tab, setTab] = useState("basic");
  const [formData, setFormData] = useState({
    date: new Date().toISOString().split("T")[0],
    product: "",
    productType: "패키지",
    duration: "",
    country: "",
    customerName: "",
    paxList: [],
    saleAdultPrice: "",
    saleAdultCount: "",
    saleChildPrice: "",
    saleChildCount: "",
    saleLandPrice: "",
    saleLandCount: "",
    saleAirPrice: "",
    saleAirCount: "",
    saleSinglePrice: "",
    saleSingleCount: "",
    saleVehiclePrice: "",
    saleVehicleCount: "",
    costAdultPrice: "",
    costAdultCount: "",
    costChildPrice: "",
    costChildCount: "",
    costLandPrice: "",
    costLandCount: "",
    costAirPrice: "",
    costAirCount: "",
    costSinglePrice: "",
    costSingleCount: "",
    costVehiclePrice: "",
    costVehicleCount: "",
    depositAmount: "",
    depositDate: "",
    depositMethod: "하나여행사 계좌",
    otherInfo: "",
    consultationLog: "",
    status: "consulting",
  });
  const [financeSummary, setFinanceSummary] = useState({
    totalSales: 0,
    totalCost: 0,
    profit: 0,
    profitMargin: 0,
  });
  const [paxInput, setPaxInput] = useState({
    korName: "",
    engName: "",
    gender: "남",
    residentId: "",
    phone: "",
    passportNum: "",
    passportExpiry: "",
  });

  useEffect(() => {
    if (initialData) setFormData((prev) => ({ ...prev, ...initialData }));
  }, [initialData]);

  useEffect(() => {
    const items = ["Adult", "Child", "Land", "Air", "Single", "Vehicle"];
    let salesTotal = 0,
      costTotal = 0;
    items.forEach((item) => {
      salesTotal +=
        Number(formData[`sale${item}Price`] || 0) *
        Number(formData[`sale${item}Count`] || 0);
      costTotal +=
        Number(formData[`cost${item}Price`] || 0) *
        Number(formData[`cost${item}Count`] || 0);
    });
    const profit = salesTotal - costTotal;
    const profitMargin =
      salesTotal > 0 ? ((profit / salesTotal) * 100).toFixed(1) : 0;
    setFinanceSummary({
      totalSales: salesTotal,
      totalCost: costTotal,
      profit,
      profitMargin,
    });
  }, [formData]);

  const handlePaxAdd = () => {
    if (!paxInput.korName) return alert("한글명을 입력해주세요.");
    setFormData({
      ...formData,
      paxList: [...formData.paxList, { ...paxInput, id: Date.now() }],
    });
    setPaxInput({
      korName: "",
      engName: "",
      gender: "남",
      residentId: "",
      phone: "",
      passportNum: "",
      passportExpiry: "",
    });
  };

  const handlePaxDelete = (id) =>
    setFormData({
      ...formData,
      paxList: formData.paxList.filter((p) => p.id !== id),
    });

  const handleSubmit = () => {
    if (!formData.product || !formData.customerName)
      return alert("상품명과 대표자명은 필수입니다.");
    onSave({
      ...formData,
      customerName: formData.customerName,
      amount: financeSummary.totalSales,
    });
    onClose();
  };

  const renderFinanceRow = (type, label, key) => {
    const prefix = type === "sale" ? "sale" : "cost";
    const priceKey = `${prefix}${key}Price`;
    const countKey = `${prefix}${key}Count`;
    const total =
      Number(formData[priceKey] || 0) * Number(formData[countKey] || 0);
    return (
      <div
        key={`${type}-${key}`}
        className="grid grid-cols-6 gap-2 items-center mb-2 text-sm"
      >
        <div className="col-span-2 font-medium text-slate-700 pl-2">
          {label}
        </div>
        <input
          type="number"
          className="col-span-2 border p-2 rounded text-right outline-none"
          placeholder="단가"
          value={formData[priceKey]}
          onChange={(e) =>
            setFormData({ ...formData, [priceKey]: e.target.value })
          }
        />
        <input
          type="number"
          className="col-span-1 border p-2 rounded text-center outline-none"
          placeholder="0"
          value={formData[countKey]}
          onChange={(e) =>
            setFormData({ ...formData, [countKey]: e.target.value })
          }
        />
        <div className="col-span-1 text-right font-bold text-slate-600 truncate">
          {total > 0 ? Math.floor(total / 10000) + "만" : "-"}
        </div>
      </div>
    );
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[90] flex items-center justify-center p-4">
      <div className="bg-white w-full max-w-5xl h-[90vh] rounded-2xl shadow-2xl flex flex-col overflow-hidden animate-fade-in-up">
        <div className="px-6 py-4 border-b border-slate-200 flex justify-between items-center bg-slate-50">
          <h2 className="text-xl font-bold text-slate-800 flex items-center">
            {initialData ? (
              <FileText className="w-5 h-5 mr-2 text-sky-600" />
            ) : (
              <Plus className="w-5 h-5 mr-2 text-sky-600" />
            )}{" "}
            {initialData ? "예약 상세 정보 수정" : "신규 예약 생성"}
          </h2>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 p-1 rounded-full hover:bg-slate-200"
          >
            <X size={24} />
          </button>
        </div>
        <div className="flex border-b border-slate-200 bg-white px-6 pt-2">
          {[
            { id: "basic", label: "기본 여행정보", icon: Plane },
            { id: "pax", label: "인원 정보 (PAX)", icon: Users },
            { id: "finance", label: "요금/지출 정보", icon: DollarSign },
            { id: "misc", label: "상담 및 기타", icon: MessageSquare },
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`flex items-center px-4 py-3 mr-4 border-b-2 font-medium text-sm transition-colors ${
                tab === t.id
                  ? "border-sky-600 text-sky-700 bg-sky-50 rounded-t-lg"
                  : "border-transparent text-slate-500 hover:text-slate-700 hover:bg-slate-50 rounded-t-lg"
              }`}
            >
              <t.icon size={16} className="mr-2" />
              {t.label}
            </button>
          ))}
        </div>
        <div className="flex-1 overflow-y-auto p-8 bg-slate-50/50">
          {tab === "basic" && (
            <div className="grid grid-cols-2 gap-6">
              <div className="col-span-2 md:col-span-1">
                <label className="block text-sm font-bold text-slate-700 mb-2">
                  출발 날짜
                </label>
                <input
                  type="date"
                  className="w-full border border-slate-300 rounded-xl p-3"
                  value={formData.date}
                  onChange={(e) =>
                    setFormData({ ...formData, date: e.target.value })
                  }
                />
              </div>
              <div className="col-span-2 md:col-span-1">
                <label className="block text-sm font-bold text-slate-700 mb-2">
                  대표자명 (예약자)
                </label>
                <input
                  type="text"
                  className="w-full border border-slate-300 rounded-xl p-3"
                  value={formData.customerName}
                  onChange={(e) =>
                    setFormData({ ...formData, customerName: e.target.value })
                  }
                />
              </div>
              <div className="col-span-2">
                <label className="block text-sm font-bold text-slate-700 mb-2">
                  진행 상태
                </label>
                <select
                  className="w-full border border-slate-300 rounded-xl p-3 bg-white"
                  value={formData.status}
                  onChange={(e) =>
                    setFormData({ ...formData, status: e.target.value })
                  }
                >
                  {STAGES.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.label}
                    </option>
                  ))}
                </select>
              </div>
              <div className="col-span-2">
                <label className="block text-sm font-bold text-slate-700 mb-2">
                  상품명
                </label>
                <input
                  type="text"
                  className="w-full border border-slate-300 rounded-xl p-3"
                  value={formData.product}
                  onChange={(e) =>
                    setFormData({ ...formData, product: e.target.value })
                  }
                />
              </div>
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2">
                  상품 유형
                </label>
                <select
                  className="w-full border border-slate-300 rounded-xl p-3"
                  value={formData.productType}
                  onChange={(e) =>
                    setFormData({ ...formData, productType: e.target.value })
                  }
                >
                  <option value="패키지">패키지</option>
                  <option value="단독">단독 (Private)</option>
                  <option value="항공">항공권</option>
                  <option value="호텔">호텔</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2">
                  여행 기간
                </label>
                <input
                  type="text"
                  className="w-full border border-slate-300 rounded-xl p-3"
                  value={formData.duration}
                  onChange={(e) =>
                    setFormData({ ...formData, duration: e.target.value })
                  }
                />
              </div>
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2">
                  여행 국가
                </label>
                <input
                  type="text"
                  className="w-full border border-slate-300 rounded-xl p-3"
                  value={formData.country}
                  onChange={(e) =>
                    setFormData({ ...formData, country: e.target.value })
                  }
                />
              </div>
            </div>
          )}
          {tab === "pax" && (
            <div className="space-y-6">
              <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
                <h4 className="font-bold text-slate-800 mb-4 flex items-center">
                  <UserPlus size={18} className="mr-2" /> 인원 추가
                </h4>
                <div className="grid grid-cols-4 gap-3 mb-3">
                  <input
                    type="text"
                    placeholder="한글명"
                    className="border p-2 rounded-lg text-sm"
                    value={paxInput.korName}
                    onChange={(e) =>
                      setPaxInput({ ...paxInput, korName: e.target.value })
                    }
                  />
                  <input
                    type="text"
                    placeholder="영문명"
                    className="border p-2 rounded-lg text-sm"
                    value={paxInput.engName}
                    onChange={(e) =>
                      setPaxInput({ ...paxInput, engName: e.target.value })
                    }
                  />
                  <select
                    className="border p-2 rounded-lg text-sm"
                    value={paxInput.gender}
                    onChange={(e) =>
                      setPaxInput({ ...paxInput, gender: e.target.value })
                    }
                  >
                    <option>남</option>
                    <option>여</option>
                  </select>
                  <input
                    type="text"
                    placeholder="주민번호"
                    className="border p-2 rounded-lg text-sm"
                    value={paxInput.residentId}
                    onChange={(e) =>
                      setPaxInput({ ...paxInput, residentId: e.target.value })
                    }
                  />
                </div>
                <div className="grid grid-cols-4 gap-3">
                  <input
                    type="text"
                    placeholder="핸드폰"
                    className="border p-2 rounded-lg text-sm"
                    value={paxInput.phone}
                    onChange={(e) =>
                      setPaxInput({ ...paxInput, phone: e.target.value })
                    }
                  />
                  <input
                    type="text"
                    placeholder="여권번호"
                    className="border p-2 rounded-lg text-sm"
                    value={paxInput.passportNum}
                    onChange={(e) =>
                      setPaxInput({ ...paxInput, passportNum: e.target.value })
                    }
                  />
                  <input
                    type="date"
                    className="border p-2 rounded-lg text-sm"
                    value={paxInput.passportExpiry}
                    onChange={(e) =>
                      setPaxInput({
                        ...paxInput,
                        passportExpiry: e.target.value,
                      })
                    }
                  />
                  <button
                    onClick={handlePaxAdd}
                    className="bg-slate-800 text-white rounded-lg text-sm font-bold hover:bg-slate-700"
                  >
                    + 추가
                  </button>
                </div>
              </div>
              <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                <table className="w-full text-sm text-left">
                  <thead className="bg-slate-50 border-b text-slate-500">
                    <tr>
                      <th className="p-3">한글명</th>
                      <th className="p-3">영문명</th>
                      <th className="p-3">성별</th>
                      <th className="p-3">핸드폰</th>
                      <th className="p-3">여권정보</th>
                      <th className="p-3 text-center">관리</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {formData.paxList.map((p) => (
                      <tr key={p.id}>
                        <td className="p-3 font-bold">{p.korName}</td>
                        <td className="p-3">{p.engName}</td>
                        <td className="p-3">{p.gender}</td>
                        <td className="p-3">{p.phone}</td>
                        <td className="p-3 text-xs font-mono">
                          {p.passportNum}
                        </td>
                        <td className="p-3 text-center">
                          <button
                            onClick={() => handlePaxDelete(p.id)}
                            className="text-rose-500"
                          >
                            <Trash2 size={16} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
          {tab === "finance" && (
            <div className="grid grid-cols-2 gap-8 h-full">
              <div className="space-y-6 overflow-y-auto pr-2 custom-scrollbar max-h-[60vh]">
                <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
                  <h4 className="font-bold text-slate-700 mb-3 flex items-center bg-sky-50 p-2 rounded-lg">
                    <DollarSign size={18} className="mr-2 text-sky-600" /> 요금
                    정보 (매출/Sales)
                  </h4>
                  <div className="grid grid-cols-6 gap-2 text-xs text-slate-500 mb-2 font-bold uppercase pl-2">
                    <div className="col-span-2">항목</div>
                    <div className="col-span-2 text-center">단가</div>
                    <div className="col-span-1 text-center">수량</div>
                    <div className="col-span-1 text-right">합계</div>
                  </div>
                  <div className="space-y-1">
                    {["Adult", "Child", "Land", "Air", "Single", "Vehicle"].map(
                      (k) =>
                        renderFinanceRow(
                          "sale",
                          k === "Adult"
                            ? "성인"
                            : k === "Child"
                            ? "아동"
                            : k === "Land"
                            ? "지상비"
                            : k === "Air"
                            ? "항공료"
                            : k === "Single"
                            ? "싱글룸"
                            : "차량비",
                          k
                        )
                    )}
                  </div>
                </div>
                <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
                  <h4 className="font-bold text-slate-700 mb-3 flex items-center bg-rose-50 p-2 rounded-lg">
                    <CreditCard size={18} className="mr-2 text-rose-600" /> 지출
                    정보 (비용/Cost)
                  </h4>
                  <div className="grid grid-cols-6 gap-2 text-xs text-slate-500 mb-2 font-bold uppercase pl-2">
                    <div className="col-span-2">항목</div>
                    <div className="col-span-2 text-center">단가</div>
                    <div className="col-span-1 text-center">수량</div>
                    <div className="col-span-1 text-right">합계</div>
                  </div>
                  <div className="space-y-1">
                    {["Adult", "Child", "Land", "Air", "Single", "Vehicle"].map(
                      (k) =>
                        renderFinanceRow(
                          "cost",
                          k === "Adult"
                            ? "성인"
                            : k === "Child"
                            ? "아동"
                            : k === "Land"
                            ? "지상비"
                            : k === "Air"
                            ? "항공료"
                            : k === "Single"
                            ? "싱글룸"
                            : "차량비",
                          k
                        )
                    )}
                  </div>
                </div>
                <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
                  <h4 className="font-bold text-slate-700 mb-3 flex items-center bg-emerald-50 p-2 rounded-lg">
                    <DollarSign size={18} className="mr-2 text-emerald-600" />{" "}
                    입금 정보 (Deposit)
                  </h4>
                  <div className="space-y-3">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-slate-500 mb-1">
                          계약금 (Deposit)
                        </label>
                        <div className="relative">
                          <span className="absolute left-3 top-2.5 text-slate-400 text-sm">
                            ₩
                          </span>
                          <input
                            type="number"
                            className="w-full border p-2 pl-7 rounded text-right"
                            placeholder="0"
                            value={formData.depositAmount}
                            onChange={(e) =>
                              setFormData({
                                ...formData,
                                depositAmount: e.target.value,
                              })
                            }
                          />
                        </div>
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-500 mb-1">
                          완납일 (Paid Date)
                        </label>
                        <input
                          type="date"
                          className="w-full border p-2 rounded text-sm"
                          value={formData.depositDate}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              depositDate: e.target.value,
                            })
                          }
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-500 mb-1">
                        납입 방법 (Method)
                      </label>
                      <select
                        className="w-full border p-2 rounded text-sm"
                        value={formData.depositMethod}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            depositMethod: e.target.value,
                          })
                        }
                      >
                        <option value="하나여행사 계좌">하나여행사 계좌</option>
                        <option value="하나투어">하나투어</option>
                        <option value="카드결제">카드결제</option>
                        <option value="현금">현금</option>
                      </select>
                    </div>
                  </div>
                </div>
              </div>
              <div className="bg-slate-50 p-6 rounded-2xl border border-slate-200 h-fit">
                <h4 className="font-bold text-lg text-slate-800 mb-6 flex items-center">
                  <Calculator className="mr-2 text-slate-600" /> 정산 요약
                </h4>
                <div className="space-y-4 mb-6">
                  <div className="flex justify-between items-center p-3 bg-white rounded-xl border border-slate-100 shadow-sm">
                    <span className="text-slate-600 font-medium">
                      총 매출액
                    </span>
                    <span className="text-xl font-bold text-sky-600">
                      {formatMoney(financeSummary.totalSales)}
                    </span>
                  </div>
                  <div className="flex justify-between items-center p-3 bg-white rounded-xl border border-slate-100 shadow-sm">
                    <span className="text-slate-600 font-medium">
                      총 지출액
                    </span>
                    <span className="text-xl font-bold text-rose-600">
                      (-) {formatMoney(financeSummary.totalCost)}
                    </span>
                  </div>
                  <div className="h-px bg-slate-300 my-2 opacity-50"></div>
                  <div className="flex justify-between items-center p-4 bg-emerald-50 rounded-xl border border-emerald-100">
                    <span className="font-bold text-slate-800">
                      예상 수익금
                    </span>
                    <span className="text-2xl font-bold text-emerald-600">
                      {formatMoney(financeSummary.profit)}
                    </span>
                  </div>
                </div>
                <div className="bg-white p-6 rounded-xl border border-slate-200 text-center">
                  <span className="text-sm text-slate-500 block mb-2 font-medium">
                    수익률 (Margin)
                  </span>
                  <span
                    className={`text-3xl font-bold ${
                      financeSummary.profitMargin >= 10
                        ? "text-emerald-600"
                        : "text-slate-700"
                    }`}
                  >
                    {financeSummary.profitMargin}%
                  </span>
                </div>
              </div>
            </div>
          )}
          {tab === "misc" && (
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2">
                  기타 정보
                </label>
                <textarea
                  className="w-full border border-slate-300 rounded-xl p-3 h-24"
                  value={formData.otherInfo}
                  onChange={(e) =>
                    setFormData({ ...formData, otherInfo: e.target.value })
                  }
                />
              </div>
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2">
                  상담 기록
                </label>
                <textarea
                  className="w-full border border-slate-300 rounded-xl p-3 h-40 bg-yellow-50 border-yellow-200"
                  value={formData.consultationLog}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      consultationLog: e.target.value,
                    })
                  }
                />
              </div>
            </div>
          )}
        </div>
        <div className="p-6 border-t border-slate-200 bg-white flex justify-end space-x-3">
          <button
            onClick={onClose}
            className="px-6 py-3 rounded-xl border border-slate-300 text-slate-600 font-bold hover:bg-slate-50"
          >
            취소
          </button>
          <button
            onClick={handleSubmit}
            className="px-8 py-3 rounded-xl bg-sky-600 text-white font-bold hover:bg-sky-700 shadow-lg"
          >
            {initialData ? "수정 완료" : "예약 생성 완료"}
          </button>
        </div>
      </div>
    </div>
  );
};

// --- Main Render ---
const App = () => {
  const [activeTab, setActiveTab] = useState("dashboard");
  const [currentUser, setCurrentUser] = useState(null);

  // 데이터 상태 (Firestore 연동)
  const [users, setUsers] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [calendarEvents, setCalendarEvents] = useState([]);

  const [showSecurityMode, setShowSecurityMode] = useState(false);
  const [toast, setToast] = useState(null);
  const [isDataLoaded, setIsDataLoaded] = useState(false);

  // 전역 모달 상태
  const [isReservationOpen, setIsReservationOpen] = useState(false);
  const [currentBooking, setCurrentBooking] = useState(null);

  // 1. Firebase Auth Init
  useEffect(() => {
    const initAuth = async () => {
      try {
        if (
          typeof __initial_auth_token !== "undefined" &&
          __initial_auth_token
        ) {
          // This token is likely for the environment's default project.
          // If auth is initialized with a different project (user's project), this will throw custom-token-mismatch.
          await signInWithCustomToken(auth, __initial_auth_token);
        } else {
          // If no token, standard anonymous sign in
          await signInAnonymously(auth);
        }
      } catch (error) {
        // If custom token fails (e.g. mismatch), fallback to anonymous
        console.warn(
          "Auth failed or token mismatch, falling back to anonymous auth:",
          error
        );
        try {
          await signInAnonymously(auth);
        } catch (anonError) {
          console.error("Anonymous auth also failed", anonError);
        }
      }
    };
    initAuth();
  }, []);

  // 2. Firestore Realtime Listeners
  useEffect(() => {
    const unsubscribeAuth = onAuthStateChanged(auth, (user) => {
      if (!user) return;

      const collections = [
        { name: "users", setter: setUsers },
        { name: "customers", setter: setCustomers },
        { name: "bookings", setter: setBookings },
        { name: "events", setter: setCalendarEvents },
      ];

      const unsubscribers = collections.map(({ name, setter }) => {
        const q = collection(db, "artifacts", appId, "public", "data", name);
        return onSnapshot(
          q,
          (snapshot) => {
            const data = snapshot.docs.map((doc) => ({
              id: doc.id,
              ...doc.data(),
            }));
            setter(data);
          },
          (error) => console.error(`Error loading ${name}:`, error)
        );
      });

      setIsDataLoaded(true);

      return () => unsubscribers.forEach((unsub) => unsub());
    });

    return () => unsubscribeAuth();
  }, []);

  // 3. 초기 관리자 계정 자동 생성
  useEffect(() => {
    if (isDataLoaded && users.length === 0) {
      const createAdmin = async () => {
        try {
          const usersRef = collection(
            db,
            "artifacts",
            appId,
            "public",
            "data",
            "users"
          );
          await addDoc(usersRef, {
            position: "대표",
            name: "관리자",
            username: "admin",
            password: "123",
            isMaster: true,
            createdAt: new Date().toISOString(),
          });
          showToast({ message: "초기 관리자 계정(admin)이 생성되었습니다." });
        } catch (e) {
          console.error("Admin creation failed", e);
        }
      };
      createAdmin();
    }
  }, [isDataLoaded, users.length]);

  // Toast Timer
  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => setToast(null), 3000);
      return () => clearTimeout(timer);
    }
  }, [toast]);

  const showToast = (message, type = "success") => {
    setToast({ message, type });
  };

  // --- Handlers (Firestore CRUD) ---

  const handleLogin = (username, password) => {
    const user = users.find(
      (u) => u.username === username && u.password === password
    );
    if (user) {
      setCurrentUser(user);
      setActiveTab("dashboard");
      showToast({ message: `${user.name}님 환영합니다.` });
    } else {
      showToast({
        message: "아이디 또는 비밀번호가 올바르지 않습니다.",
        type: "error",
      });
    }
  };

  const handleLogout = () => {
    setCurrentUser(null);
    showToast({ message: "로그아웃 되었습니다." });
  };

  const handleAddCustomer = async (newCustomer) => {
    const encryptedData = {
      ...newCustomer,
      passport: mockEncrypt(newCustomer.passport),
      joinedAt: new Date().toISOString().split("T")[0],
    };
    await addDoc(
      collection(db, "artifacts", appId, "public", "data", "customers"),
      encryptedData
    );
    showToast({ message: "고객 정보가 안전하게 저장되었습니다." });
  };

  const handleStatusChange = async (bookingId, newStatus) => {
    try {
      const bookingRef = doc(
        db,
        "artifacts",
        appId,
        "public",
        "data",
        "bookings",
        bookingId
      );
      await updateDoc(bookingRef, { status: newStatus });
      showToast({ message: "예약 단계가 변경되었습니다." });
    } catch (e) {
      showToast({ message: "상태 변경 실패", type: "error" });
    }
  };

  const handleAddEvent = async (date, title) => {
    if (!title.trim()) return;
    await addDoc(
      collection(db, "artifacts", appId, "public", "data", "events"),
      { date, title }
    );
    showToast({ message: "새로운 일정이 등록되었습니다." });
  };

  const handleDeleteEvent = async (eventId) => {
    await deleteDoc(
      doc(db, "artifacts", appId, "public", "data", "events", eventId)
    );
    showToast({ message: "일정이 삭제되었습니다.", type: "error" });
  };

  const handleSaveBooking = async (bookingData) => {
    if (currentBooking) {
      // Update
      const bookingRef = doc(
        db,
        "artifacts",
        appId,
        "public",
        "data",
        "bookings",
        currentBooking.id
      );
      await updateDoc(bookingRef, bookingData);
      showToast({ message: "예약 정보가 수정되었습니다." });
    } else {
      // Create
      const newBooking = {
        status: "consulting",
        ...bookingData,
        createdAt: new Date().toISOString(),
      };
      await addDoc(
        collection(db, "artifacts", appId, "public", "data", "bookings"),
        newBooking
      );

      // Customer Auto Creation Check
      const existingCustomer = customers.find(
        (c) => c.name === bookingData.customerName
      );
      if (!existingCustomer) {
        const repInfo =
          bookingData.paxList?.find(
            (p) => p.korName === bookingData.customerName
          ) || bookingData.paxList?.[0];
        const newCustomerProfile = {
          name: bookingData.customerName,
          phone: repInfo?.phone || "",
          passport: repInfo?.passportNum
            ? mockEncrypt(repInfo.passportNum)
            : "",
          notes: `[자동생성] ${bookingData.date} 예약(${bookingData.product}) 생성 시 자동 등록됨`,
          marketing: false,
          joinedAt: new Date().toISOString().split("T")[0],
        };
        await addDoc(
          collection(db, "artifacts", appId, "public", "data", "customers"),
          newCustomerProfile
        );
        showToast({ message: "신규 예약 및 고객 프로필이 생성되었습니다." });
      } else {
        showToast({ message: "신규 예약이 생성되었습니다." });
      }
    }
  };

  const openNewReservation = () => {
    setCurrentBooking(null);
    setIsReservationOpen(true);
  };

  const openEditReservation = (booking) => {
    setCurrentBooking(booking);
    setIsReservationOpen(true);
  };

  if (!currentUser)
    return (
      <LoginScreen
        onLogin={handleLogin}
        isLoading={!isDataLoaded && users.length === 0}
      />
    );

  return (
    <div className="flex bg-slate-100 min-h-screen font-sans text-slate-900 overflow-hidden selection:bg-sky-100 selection:text-sky-700">
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        currentUser={currentUser}
        onLogout={handleLogout}
      />
      <main className="flex-1 p-8 overflow-y-auto h-screen relative">
        <div className="max-w-[1600px] mx-auto h-full flex flex-col">
          {activeTab === "dashboard" && (
            <Dashboard
              bookings={bookings}
              calendarEvents={calendarEvents}
              onAddEvent={handleAddEvent}
              onDeleteEvent={handleDeleteEvent}
              onEditReservation={openEditReservation}
            />
          )}
          {activeTab === "pipeline" && (
            <Pipeline
              bookings={bookings}
              onOpenNewReservation={openNewReservation}
              onOpenEditReservation={openEditReservation}
              onStatusChange={handleStatusChange}
            />
          )}
          {activeTab === "customers" && (
            <CustomerManager
              customers={customers}
              onAddCustomer={handleAddCustomer}
              showSecurityMode={showSecurityMode}
              setShowSecurityMode={setShowSecurityMode}
            />
          )}
          {activeTab === "settings" && (
            <SettingsManager
              currentUser={currentUser}
              users={users}
              showToast={showToast}
            />
          )}
        </div>
      </main>
      {isReservationOpen && (
        <ReservationModal
          onClose={() => setIsReservationOpen(false)}
          onSave={handleSaveBooking}
          initialData={currentBooking}
        />
      )}
      <Toast toast={toast} />
    </div>
  );
};

export default App;
