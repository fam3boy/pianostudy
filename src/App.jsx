// 스토리지 유틸리티 추가 (import 문 아래, export default 위에)
const storage = {
  async get(key) {
    if (typeof window.storage !== 'undefined') {
      return await storage.get(key);
    }
    const value = localStorage.getItem(key);
    return value ? { key, value } : null;
  },
  
  async set(key, value) {
    if (typeof window.storage !== 'undefined') {
      return await storage.set(key, value);
    }
    localStorage.setItem(key, value);
    return { key, value };
  }
};

import React, { useState, useEffect, useRef } from 'react';
import { Music, Search, Play, Pause, Plus, Trash2, LogOut, User } from 'lucide-react';

export default function PianoPracticeApp() {
  const [currentUser, setCurrentUser] = useState(null);
  const [loginForm, setLoginForm] = useState({ username: '', password: '' });
  const [isRegistering, setIsRegistering] = useState(false);
  const [activeTab, setActiveTab] = useState('practicing');
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [practicingPieces, setPracticingPieces] = useState([]);
  const [completedPieces, setCompletedPieces] = useState([]);
  const [metronomeActive, setMetronomeActive] = useState(false);
  const [bpm, setBpm] = useState(120);
  const audioContextRef = useRef(null);
  const metronomeIntervalRef = useRef(null);

  // 피아노 곡 데이터베이스
  const pianoRepertoire = [
    // 바로크
    { title: "골드베르크 변주곡", composer: "바흐", period: "바로크", difficulty: "최고급", description: "30개의 변주로 이루어진 건반 음악의 걸작" },
    { title: "평균율 클라비어곡집 1권 1번 프렐류드", composer: "바흐", period: "바로크", difficulty: "중급", description: "바흐의 대표적인 전주곡" },
    { title: "이탈리아 협주곡", composer: "바흐", period: "바로크", difficulty: "고급", description: "관현악의 협주곡 형식을 건반악기로 표현" },
    { title: "프랑스 모음곡 5번", composer: "바흐", period: "바로크", difficulty: "고급", description: "우아한 프랑스 스타일의 춤곡 모음" },
    
    // 고전
    { title: "피아노 소나타 8번 '비창'", composer: "베토벤", period: "고전", difficulty: "고급", description: "극적인 감정 표현이 돋보이는 소나타" },
    { title: "피아노 소나타 14번 '월광'", composer: "베토벤", period: "고전", difficulty: "고급", description: "신비로운 1악장으로 유명한 소나타" },
    { title: "피아노 소나타 23번 '열정'", composer: "베토벤", period: "고전", difficulty: "최고급", description: "격렬한 감정이 폭발하는 소나타" },
    { title: "피아노 소나타 16번 C장조 K.545", composer: "모차르트", period: "고전", difficulty: "중급", description: "교육용으로 쓰이는 밝고 경쾌한 소나타" },
    { title: "피아노 소나타 11번 A장조 K.331 '터키 행진곡'", composer: "모차르트", period: "고전", difficulty: "중급", description: "유명한 터키 행진곡이 3악장에 포함" },
    { title: "피아노 협주곡 21번 C장조 K.467", composer: "모차르트", period: "고전", difficulty: "고급", description: "아름다운 2악장으로 유명한 협주곡" },
    
    // 낭만
    { title: "녹턴 Op.9 No.2", composer: "쇼팽", period: "낭만", difficulty: "중급", description: "가장 유명한 야상곡 중 하나" },
    { title: "발라드 1번 g단조 Op.23", composer: "쇼팽", period: "낭만", difficulty: "최고급", description: "극적인 서사시적 작품" },
    { title: "에튀드 Op.10 No.3 '이별의 곡'", composer: "쇼팽", period: "낭만", difficulty: "고급", description: "서정적이고 아름다운 연습곡" },
    { title: "에튀드 Op.10 No.12 '혁명'", composer: "쇼팽", period: "낭만", difficulty: "최고급", description: "격렬한 감정이 담긴 연습곡" },
    { title: "환상 즉흥곡 Op.66", composer: "쇼팽", period: "낭만", difficulty: "고급", description: "화려하고 즉흥적인 작품" },
    { title: "왈츠 Op.64 No.2 C#단조", composer: "쇼팽", period: "낭만", difficulty: "중급", description: "우아하고 감성적인 왈츠" },
    { title: "폴로네즈 Op.53 '영웅'", composer: "쇼팽", period: "낭만", difficulty: "최고급", description: "웅장하고 기교적인 폴란드 춤곡" },
    { title: "즉흥곡 Op.90 No.2", composer: "슈베르트", period: "낭만", difficulty: "고급", description: "서정적인 즉흥곡" },
    { title: "악흥의 순간 Op.94 No.3", composer: "슈베르트", period: "낭만", difficulty: "중급", description: "부드럽고 아름다운 소품" },
    { title: "헝가리 광시곡 2번", composer: "리스트", period: "낭만", difficulty: "최고급", description: "화려한 기교의 헝가리풍 작품" },
    { title: "사랑의 꿈 3번", composer: "리스트", period: "낭만", difficulty: "고급", description: "낭만적이고 서정적인 작품" },
    { title: "라 캄파넬라", composer: "리스트", period: "낭만", difficulty: "최고급", description: "파가니니 주제에 의한 초절기교 연습곡" },
    { title: "피아노 소나타 b단조", composer: "리스트", period: "낭만", difficulty: "최고급", description: "단일 악장의 거대한 소나타" },
    { title: "무언가 Op.19 No.1 '감미로운 추억'", composer: "멘델스존", period: "낭만", difficulty: "초급", description: "부드럽고 서정적인 소품" },
    { title: "무언가 Op.62 No.6 '봄의 노래'", composer: "멘델스존", period: "낭만", difficulty: "중급", description: "경쾌하고 밝은 봄의 분위기" },
    { title: "피아노 협주곡 a단조 Op.54", composer: "슈만", period: "낭만", difficulty: "최고급", description: "낭만주의 협주곡의 걸작" },
    { title: "어린이 정경 Op.15 '트로이메라이'", composer: "슈만", period: "낭만", difficulty: "초급", description: "몽환적이고 평화로운 소품" },
    { title: "나비 Op.43 No.1", composer: "그리그", period: "낭만", difficulty: "중급", description: "가볍고 경쾌한 소품" },
    { title: "피아노 협주곡 a단조 Op.16", composer: "그리그", period: "낭만", difficulty: "최고급", description: "북유럽의 정서가 담긴 협주곡" },
    { title: "빗방울 전주곡 Op.28 No.15", composer: "쇼팽", period: "낭만", difficulty: "중급", description: "반복되는 음형이 빗방울을 연상시키는 작품" },
    
    // 인상주의/현대
    { title: "달빛", composer: "드뷔시", period: "인상주의", difficulty: "고급", description: "몽환적인 분위기의 대표작" },
    { title: "아라베스크 1번", composer: "드뷔시", period: "인상주의", difficulty: "중급", description: "우아하고 흐르는 듯한 작품" },
    { title: "물의 유희", composer: "라벨", period: "인상주의", difficulty: "최고급", description: "물의 움직임을 표현한 기교적 작품" },
    { title: "죽은 왕녀를 위한 파반느", composer: "라벨", period: "인상주의", difficulty: "고급", description: "고귀하고 애수 어린 춤곡" },
    { title: "라 발스", composer: "라벨", period: "인상주의", difficulty: "최고급", description: "화려하고 어지러운 왈츠" },
    { title: "토카타 Op.11", composer: "프로코피예프", period: "현대", difficulty: "최고급", description: "기계적이고 타악기적인 작품" },
    { title: "3개의 오렌지 사랑에서의 행진곡", composer: "프로코피예프", period: "현대", difficulty: "중급", description: "경쾌하고 리드미컬한 행진곡" },
    { title: "피아노 소나타 2번 '콩코드'", composer: "아이브스", period: "현대", difficulty: "최고급", description: "실험적이고 혁신적인 미국 음악" },
    { title: "루마니안 민속무곡", composer: "바르톡", period: "현대", difficulty: "중급", description: "민속음악을 기반으로 한 6개의 춤곡" },
    { title: "미크로코스모스", composer: "바르톡", period: "현대", difficulty: "초급-최고급", description: "153개의 진보적 피아노 소품집" },
    { title: "볼레로", composer: "라벨", period: "인상주의", difficulty: "고급", description: "반복되는 리듬과 주제의 관현악곡 피아노 버전" },
  ];

  // 곡 검색 자동완성
  useEffect(() => {
    if (searchQuery.trim().length < 2) {
      setSuggestions([]);
      setShowSuggestions(false);
      return;
    }

    const query = searchQuery.toLowerCase();
    const filtered = pianoRepertoire.filter(piece => 
      piece.title.toLowerCase().includes(query) || 
      piece.composer.toLowerCase().includes(query)
    ).slice(0, 8);

    setSuggestions(filtered);
    setShowSuggestions(filtered.length > 0);
  }, [searchQuery]);

  // 로그인/회원가입 처리
  const handleAuth = async (e) => {
    e.preventDefault();
    
    try {
      const userData = await storage.get(`user:${loginForm.username}`);
      
      if (isRegistering) {
        if (userData) {
          alert('이미 존재하는 사용자입니다.');
          return;
        }
        await storage.set(`user:${loginForm.username}`, JSON.stringify({
          password: loginForm.password,
          practicingPieces: [],
          completedPieces: []
        }));
        alert('회원가입이 완료되었습니다!');
        setIsRegistering(false);
      } else {
        if (!userData) {
          alert('존재하지 않는 사용자입니다.');
          return;
        }
        const user = JSON.parse(userData.value);
        if (user.password !== loginForm.password) {
          alert('비밀번호가 일치하지 않습니다.');
          return;
        }
        setCurrentUser(loginForm.username);
        setPracticingPieces(user.practicingPieces || []);
        setCompletedPieces(user.completedPieces || []);
      }
    } catch (error) {
      if (isRegistering) {
        await storage.set(`user:${loginForm.username}`, JSON.stringify({
          password: loginForm.password,
          practicingPieces: [],
          completedPieces: []
        }));
        alert('회원가입이 완료되었습니다!');
        setIsRegistering(false);
      } else {
        alert('존재하지 않는 사용자입니다.');
      }
    }
  };

  // 로그아웃
  const handleLogout = () => {
    setCurrentUser(null);
    setLoginForm({ username: '', password: '' });
    setPracticingPieces([]);
    setCompletedPieces([]);
  };

  // 데이터 저장
  const saveUserData = async (practicing, completed) => {
    if (!currentUser) return;
    
    try {
      const userData = await storage.get(`user:${currentUser}`);
      const user = JSON.parse(userData.value);
      user.practicingPieces = practicing;
      user.completedPieces = completed;
      await storage.set(`user:${currentUser}`, JSON.stringify(user));
    } catch (error) {
      console.error('데이터 저장 실패:', error);
    }
  };

  // 곡 검색
  const searchPiece = async () => {
    if (!searchQuery.trim()) return;
    
    setIsSearching(true);
    try {
      const response = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1000,
          messages: [
            { 
              role: "user", 
              content: `피아노곡 "${searchQuery}"에 대한 정보를 다음 JSON 형식으로만 답해줘. 다른 설명 없이 JSON만 반환해:
{
  "title": "곡 제목",
  "composer": "작곡가",
  "period": "시대 (바로크/고전/낭만/현대 중 하나)",
  "difficulty": "난이도 (초급/중급/고급/최고급)",
  "description": "곡에 대한 간단한 설명"
}`
            }
          ]
        })
      });

      const data = await response.json();
      const text = data.content.find(item => item.type === "text")?.text || "";
      const cleanText = text.replace(/```json|```/g, "").trim();
      const pieceInfo = JSON.parse(cleanText);
      
      setSearchResults([{ ...pieceInfo, id: Date.now() }]);
    } catch (error) {
      console.error('검색 실패:', error);
      alert('곡 정보를 찾을 수 없습니다.');
    } finally {
      setIsSearching(false);
    }
  };

  // 제안된 곡 선택
  const selectSuggestion = (piece) => {
    setSearchResults([{ ...piece, id: Date.now() }]);
    setSearchQuery('');
    setShowSuggestions(false);
  };

  // 연습중인 곡에 추가
  const addToPracticing = (piece) => {
    const newPiece = { ...piece, progress: 0, addedDate: new Date().toISOString() };
    const updated = [...practicingPieces, newPiece];
    setPracticingPieces(updated);
    saveUserData(updated, completedPieces);
    setSearchResults([]);
    setSearchQuery('');
  };

  // 진행도 업데이트
  const updateProgress = (id, newProgress) => {
    const updated = practicingPieces.map(piece => {
      if (piece.id === id) {
        return { ...piece, progress: Math.min(100, Math.max(0, newProgress)) };
      }
      return piece;
    });
    
    const completed = updated.find(p => p.id === id && p.progress === 100);
    if (completed) {
      const newPracticing = updated.filter(p => p.id !== id);
      const newCompleted = [...completedPieces, { ...completed, completedDate: new Date().toISOString() }];
      setPracticingPieces(newPracticing);
      setCompletedPieces(newCompleted);
      saveUserData(newPracticing, newCompleted);
    } else {
      setPracticingPieces(updated);
      saveUserData(updated, completedPieces);
    }
  };

  // 곡 삭제
  const removePiece = (id, isCompleted = false) => {
    if (isCompleted) {
      const updated = completedPieces.filter(p => p.id !== id);
      setCompletedPieces(updated);
      saveUserData(practicingPieces, updated);
    } else {
      const updated = practicingPieces.filter(p => p.id !== id);
      setPracticingPieces(updated);
      saveUserData(updated, completedPieces);
    }
  };

  // 메트로놈 사운드
  const playMetronomeClick = () => {
    if (!audioContextRef.current) {
      audioContextRef.current = new (window.AudioContext || window.webkitAudioContext)();
    }
    
    const ctx = audioContextRef.current;
    const oscillator = ctx.createOscillator();
    const gainNode = ctx.createGain();
    
    oscillator.connect(gainNode);
    gainNode.connect(ctx.destination);
    
    oscillator.frequency.value = 800;
    oscillator.type = 'sine';
    
    gainNode.gain.setValueAtTime(0.3, ctx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.1);
    
    oscillator.start(ctx.currentTime);
    oscillator.stop(ctx.currentTime + 0.1);
  };

  // 메트로놈 토글
  const toggleMetronome = () => {
    if (metronomeActive) {
      clearInterval(metronomeIntervalRef.current);
      setMetronomeActive(false);
    } else {
      const interval = 60000 / bpm;
      playMetronomeClick();
      metronomeIntervalRef.current = setInterval(playMetronomeClick, interval);
      setMetronomeActive(true);
    }
  };

  useEffect(() => {
    return () => {
      if (metronomeIntervalRef.current) {
        clearInterval(metronomeIntervalRef.current);
      }
    };
  }, []);

  // 로그인 화면
  if (!currentUser) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 to-blue-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-xl p-8 w-full max-w-md">
          <div className="flex items-center justify-center mb-6">
            <Music className="w-12 h-12 text-purple-600 mr-3" />
            <h1 className="text-3xl font-bold text-gray-800">피아노 연습 관리</h1>
          </div>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">사용자명</label>
              <input
                type="text"
                value={loginForm.username}
                onChange={(e) => setLoginForm({ ...loginForm, username: e.target.value })}
                onKeyPress={(e) => e.key === 'Enter' && handleAuth(e)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">비밀번호</label>
              <input
                type="password"
                value={loginForm.password}
                onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
                onKeyPress={(e) => e.key === 'Enter' && handleAuth(e)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              />
            </div>
            
            <button
              onClick={handleAuth}
              className="w-full bg-purple-600 text-white py-3 rounded-lg font-medium hover:bg-purple-700 transition"
            >
              {isRegistering ? '회원가입' : '로그인'}
            </button>
            
            <button
              onClick={() => setIsRegistering(!isRegistering)}
              className="w-full text-purple-600 py-2 text-sm hover:text-purple-700"
            >
              {isRegistering ? '이미 계정이 있으신가요? 로그인' : '계정이 없으신가요? 회원가입'}
            </button>
          </div>
        </div>
      </div>
    );
  }

  // 메인 앱 화면
  return (
    <div className="min-h-screen bg-gray-50">
      {/* 헤더 */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center">
            <Music className="w-8 h-8 text-purple-600 mr-3" />
            <h1 className="text-2xl font-bold text-gray-800">피아노 연습 관리</h1>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 text-gray-700">
              <User className="w-5 h-5" />
              <span className="font-medium">{currentUser}</span>
            </div>
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg transition"
            >
              <LogOut className="w-5 h-5" />
              로그아웃
            </button>
          </div>
        </div>
      </header>

      {/* 탭 네비게이션 */}
      <div className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex gap-8">
            <button
              onClick={() => setActiveTab('practicing')}
              className={`py-4 px-2 border-b-2 font-medium transition ${
                activeTab === 'practicing'
                  ? 'border-purple-600 text-purple-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              연습중인 곡
            </button>
            <button
              onClick={() => setActiveTab('completed')}
              className={`py-4 px-2 border-b-2 font-medium transition ${
                activeTab === 'completed'
                  ? 'border-purple-600 text-purple-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              완료된 곡
            </button>
            <button
              onClick={() => setActiveTab('metronome')}
              className={`py-4 px-2 border-b-2 font-medium transition ${
                activeTab === 'metronome'
                  ? 'border-purple-600 text-purple-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              메트로놈
            </button>
          </div>
        </div>
      </div>

      {/* 메인 컨텐츠 */}
      <main className="max-w-7xl mx-auto px-4 py-8">
        {activeTab === 'practicing' && (
          <div className="space-y-6">
            {/* 곡 검색 */}
            <div className="bg-white rounded-xl shadow-sm p-6">
              <h2 className="text-xl font-bold text-gray-800 mb-4">곡 검색</h2>
              <div className="relative">
                <div className="flex gap-3">
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && searchPiece()}
                    onFocus={() => searchQuery.length >= 2 && setShowSuggestions(true)}
                    placeholder="곡 제목이나 작곡가를 입력하세요 (예: 쇼팽, 녹턴)"
                    className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  />
                  <button
                    onClick={searchPiece}
                    disabled={isSearching}
                    className="px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition flex items-center gap-2 disabled:bg-gray-400"
                  >
                    <Search className="w-5 h-5" />
                    {isSearching ? '검색중...' : 'AI 검색'}
                  </button>
                </div>
                
                {/* 자동완성 드롭다운 */}
                {showSuggestions && suggestions.length > 0 && (
                  <div className="absolute z-10 w-full mt-2 bg-white border border-gray-200 rounded-lg shadow-lg max-h-96 overflow-y-auto">
                    {suggestions.map((piece, index) => (
                      <button
                        key={index}
                        onClick={() => selectSuggestion(piece)}
                        className="w-full text-left px-4 py-3 hover:bg-purple-50 border-b border-gray-100 last:border-b-0 transition"
                      >
                        <div className="flex justify-between items-start">
                          <div className="flex-1">
                            <div className="font-semibold text-gray-800">{piece.title}</div>
                            <div className="text-sm text-gray-600">{piece.composer}</div>
                          </div>
                          <div className="flex gap-2 ml-3">
                            <span className="px-2 py-1 bg-blue-100 text-blue-700 rounded text-xs">{piece.period}</span>
                            <span className="px-2 py-1 bg-green-100 text-green-700 rounded text-xs">{piece.difficulty}</span>
                          </div>
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </div>
              
              {searchResults.length > 0 && (
                <div className="mt-4 space-y-3">
                  {searchResults.map((piece) => (
                    <div key={piece.id} className="border border-gray-200 rounded-lg p-4 bg-gray-50">
                      <div className="flex justify-between items-start mb-2">
                        <div>
                          <h3 className="font-bold text-lg text-gray-800">{piece.title}</h3>
                          <p className="text-gray-600">{piece.composer}</p>
                        </div>
                        <button
                          onClick={() => addToPracticing(piece)}
                          className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition flex items-center gap-2"
                        >
                          <Plus className="w-4 h-4" />
                          추가
                        </button>
                      </div>
                      <div className="flex gap-3 text-sm mb-2">
                        <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full">{piece.period}</span>
                        <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full">{piece.difficulty}</span>
                      </div>
                      <p className="text-gray-600 text-sm">{piece.description}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* 연습중인 곡 목록 */}
            <div className="bg-white rounded-xl shadow-sm p-6">
              <h2 className="text-xl font-bold text-gray-800 mb-4">연습중인 곡 ({practicingPieces.length})</h2>
              {practicingPieces.length === 0 ? (
                <p className="text-gray-500 text-center py-8">연습중인 곡이 없습니다. 곡을 검색하여 추가해보세요!</p>
              ) : (
                <div className="space-y-4">
                  {practicingPieces.map((piece) => (
                    <div key={piece.id} className="border border-gray-200 rounded-lg p-4">
                      <div className="flex justify-between items-start mb-3">
                        <div>
                          <h3 className="font-bold text-lg text-gray-800">{piece.title}</h3>
                          <p className="text-gray-600">{piece.composer}</p>
                          <div className="flex gap-2 mt-2">
                            <span className="px-2 py-1 bg-blue-100 text-blue-700 rounded text-sm">{piece.period}</span>
                            <span className="px-2 py-1 bg-green-100 text-green-700 rounded text-sm">{piece.difficulty}</span>
                          </div>
                        </div>
                        <button
                          onClick={() => removePiece(piece.id)}
                          className="text-red-500 hover:text-red-700 transition"
                        >
                          <Trash2 className="w-5 h-5" />
                        </button>
                      </div>
                      
                      <div className="space-y-2">
                        <div className="flex justify-between items-center">
                          <span className="text-sm font-medium text-gray-700">숙련도</span>
                          <span className="text-sm font-bold text-purple-600">{piece.progress}%</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-3">
                          <div
                            className="bg-purple-600 h-3 rounded-full transition-all"
                            style={{ width: `${piece.progress}%` }}
                          />
                        </div>
                        <div className="flex gap-2">
                          <button
                            onClick={() => updateProgress(piece.id, piece.progress - 10)}
                            className="px-3 py-1 bg-gray-200 text-gray-700 rounded hover:bg-gray-300 transition text-sm"
                          >
                            -10%
                          </button>
                          <button
                            onClick={() => updateProgress(piece.id, piece.progress + 10)}
                            className="px-3 py-1 bg-purple-600 text-white rounded hover:bg-purple-700 transition text-sm"
                          >
                            +10%
                          </button>
                          <input
                            type="number"
                            min="0"
                            max="100"
                            value={piece.progress}
                            onChange={(e) => updateProgress(piece.id, parseInt(e.target.value) || 0)}
                            className="flex-1 px-3 py-1 border border-gray-300 rounded text-sm"
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'completed' && (
          <div className="bg-white rounded-xl shadow-sm p-6">
            <h2 className="text-xl font-bold text-gray-800 mb-4">완료된 곡 ({completedPieces.length})</h2>
            {completedPieces.length === 0 ? (
              <p className="text-gray-500 text-center py-8">완료된 곡이 없습니다. 연습을 완료하면 여기에 표시됩니다!</p>
            ) : (
              <div className="space-y-4">
                {completedPieces.map((piece) => (
                  <div key={piece.id} className="border border-gray-200 rounded-lg p-4 bg-green-50">
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="font-bold text-lg text-gray-800">{piece.title}</h3>
                        <p className="text-gray-600">{piece.composer}</p>
                        <div className="flex gap-2 mt-2">
                          <span className="px-2 py-1 bg-blue-100 text-blue-700 rounded text-sm">{piece.period}</span>
                          <span className="px-2 py-1 bg-green-100 text-green-700 rounded text-sm">{piece.difficulty}</span>
                          <span className="px-2 py-1 bg-purple-100 text-purple-700 rounded text-sm">완료</span>
                        </div>
                        <p className="text-sm text-gray-500 mt-2">
                          완료일: {new Date(piece.completedDate).toLocaleDateString('ko-KR')}
                        </p>
                      </div>
                      <button
                        onClick={() => removePiece(piece.id, true)}
                        className="text-red-500 hover:text-red-700 transition"
                      >
                        <Trash2 className="w-5 h-5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'metronome' && (
          <div className="bg-white rounded-xl shadow-sm p-8 max-w-2xl mx-auto">
            <h2 className="text-2xl font-bold text-gray-800 mb-8 text-center">메트로놈</h2>
            
            <div className="space-y-8">
              <div className="text-center">
                <div className="text-6xl font-bold text-purple-600 mb-4">{bpm}</div>
                <div className="text-gray-600 text-lg">BPM (Beats Per Minute)</div>
              </div>
              
              <div className="space-y-4">
                <input
                  type="range"
                  min="40"
                  max="240"
                  value={bpm}
                  onChange={(e) => {
                    const newBpm = parseInt(e.target.value);
                    setBpm(newBpm);
                    if (metronomeActive) {
                      clearInterval(metronomeIntervalRef.current);
                      const interval = 60000 / newBpm;
                      metronomeIntervalRef.current = setInterval(playMetronomeClick, interval);
                    }
                  }}
                  className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                  style={{
                    background: `linear-gradient(to right, #9333ea 0%, #9333ea ${((bpm - 40) / 200) * 100}%, #e5e7eb ${((bpm - 40) / 200) * 100}%, #e5e7eb 100%)`
                  }}
                />
                
                <div className="flex justify-between text-sm text-gray-500">
                  <span>40</span>
                  <span>140</span>
                  <span>240</span>
                </div>
              </div>
              
              <div className="flex gap-3">
                <input
                  type="number"
                  min="40"
                  max="240"
                  value={bpm}
                  onChange={(e) => {
                    const newBpm = Math.min(240, Math.max(40, parseInt(e.target.value) || 40));
                    setBpm(newBpm);
                    if (metronomeActive) {
                      clearInterval(metronomeIntervalRef.current);
                      const interval = 60000 / newBpm;
                      metronomeIntervalRef.current = setInterval(playMetronomeClick, interval);
                    }
                  }}
                  className="flex-1 px-4 py-3 border border-gray-300 rounded-lg text-center text-lg font-medium"
                />
                <button
                  onClick={toggleMetronome}
                  className={`flex-1 py-4 rounded-lg font-bold text-lg transition flex items-center justify-center gap-3 ${
                    metronomeActive
                      ? 'bg-red-500 hover:bg-red-600 text-white'
                      : 'bg-purple-600 hover:bg-purple-700 text-white'
                  }`}
                >
                  {metronomeActive ? (
                    <>
                      <Pause className="w-6 h-6" />
                      정지
                    </>
                  ) : (
                    <>
                      <Play className="w-6 h-6" />
                      시작
                    </>
                  )}
                </button>
              </div>
              
              <div className="grid grid-cols-3 gap-3">
                {[60, 80, 100, 120, 140, 160].map((tempo) => (
                  <button
                    key={tempo}
                    onClick={() => {
                      setBpm(tempo);
                      if (metronomeActive) {
                        clearInterval(metronomeIntervalRef.current);
                        const interval = 60000 / tempo;
                        metronomeIntervalRef.current = setInterval(playMetronomeClick, interval);
                      }
                    }}
                    className="px-4 py-3 bg-gray-100 hover:bg-purple-100 text-gray-700 hover:text-purple-700 rounded-lg font-medium transition"
                  >
                    {tempo}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}